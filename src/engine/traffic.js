import { WORLD_WIDTH } from '../data/shiftData.js';

export class TrafficManager {
  constructor() {
    this.vehicles = [];
    this.reset();
  }

  reset() {
    // 4 varied local Aguascalientes vehicles spaced cleanly across the avenue
    this.vehicles = [
      {
        id: 'ags-taxi',
        type: 'taxi',
        label: 'Aguascalientes Taxi',
        x: 1380,
        facing: 1,
        baseSpeed: 102,
        vx: 102,
        width: 96,
        wheelAngle: 0,
        headlightFlash: 0,
        honkTextTimer: 0,
        honkLabel: '🚕 *flashes lights*',
        sprayTimer: 0,
      },
      {
        id: 'ags-suv',
        type: 'suv',
        label: 'Compact SUV',
        x: 2640,
        facing: 1,
        baseSpeed: 112,
        vx: 112,
        width: 104,
        wheelAngle: 0,
        headlightFlash: 0,
        honkTextTimer: 0,
        honkLabel: '🚙 *beep-beep!*',
        sprayTimer: 0,
      },
      {
        id: 'ags-truck',
        type: 'truck',
        label: 'Produce Truck',
        x: 3480,
        facing: -1,
        baseSpeed: 76,
        vx: -76,
        width: 138,
        wheelAngle: 0,
        headlightFlash: 0,
        honkTextTimer: 0,
        honkLabel: '🚚 *friendly honk!*',
        sprayTimer: 0,
      },
      {
        id: 'ags-sedan',
        type: 'sedan',
        label: 'Local Sedan',
        x: 4740,
        facing: -1,
        baseSpeed: 94,
        vx: -94,
        width: 94,
        wheelAngle: 0,
        headlightFlash: 0,
        honkTextTimer: 0,
        honkLabel: '🚗 *flashes lights*',
        sprayTimer: 0,
      },
    ];
  }

  triggerHonkNear(scooterX) {
    // Returns the closest vehicle within friendly honk distance (320px), if any
    let closest = null;
    let closestDist = 320;
    for (const v of this.vehicles) {
      const d = Math.abs(v.x - scooterX);
      if (d < closestDist) {
        closestDist = d;
        closest = v;
      }
    }
    if (closest) {
      closest.headlightFlash = 1.25;
      closest.honkTextTimer = 2.0;
    }
    return closest;
  }

  update(dt, policeVan = null) {
    const sprayEvents = [];

    for (const v of this.vehicles) {
      v.headlightFlash = Math.max(0, v.headlightFlash - dt);
      v.honkTextTimer = Math.max(0, v.honkTextTimer - dt);

      // Gentle spacing cushion so cars never stack onto other same-direction cars or Officer Carolina's van
      let speedScale = 1.0;

      for (const other of this.vehicles) {
        if (other === v || other.facing !== v.facing) continue;
        const ahead = (other.x - v.x) * v.facing;
        if (ahead > 0 && ahead < 300) {
          speedScale = Math.min(speedScale, Math.max(0.32, (ahead - 140) / 160));
        }
      }

      if (policeVan && policeVan.facing === v.facing) {
        const aheadVan = (policeVan.x - v.x) * v.facing;
        if (aheadVan > 0 && aheadVan < 270) {
          speedScale = Math.min(speedScale, Math.max(0.3, (aheadVan - 125) / 145));
        }
      }

      const targetVx = v.facing * v.baseSpeed * speedScale;
      v.vx += (targetVx - v.vx) * Math.min(1, dt * 3.5);
      v.x += v.vx * dt;
      v.wheelAngle += (v.vx * dt) / 15;

      // Wrap smoothly past the town edges while keeping clear of other vehicles on respawn
      if (v.facing === 1 && v.x > WORLD_WIDTH + 180) {
        let spawnX = -160;
        while (
          this.vehicles.some((o) => o !== v && Math.abs(o.x - spawnX) < 320) ||
          (policeVan && Math.abs(policeVan.x - spawnX) < 260)
        ) {
          spawnX -= 220;
        }
        v.x = spawnX;
      } else if (v.facing === -1 && v.x < -180) {
        let spawnX = WORLD_WIDTH + 160;
        while (
          this.vehicles.some((o) => o !== v && Math.abs(o.x - spawnX) < 320) ||
          (policeVan && Math.abs(policeVan.x - spawnX) < 260)
        ) {
          spawnX += 220;
        }
        v.x = spawnX;
      }

      // Subtle continuous tire rain-spray particles behind the delivery truck (and light mist behind cars)
      v.sprayTimer -= dt;
      const sprayInterval = v.type === 'truck' ? 0.08 : 0.24;
      if (v.sprayTimer <= 0 && Math.abs(v.vx) > 35) {
        v.sprayTimer = sprayInterval;
        const rearWheelX = v.x - v.facing * (v.width * 0.34);
        sprayEvents.push({
          x: rearWheelX,
          vx: -v.facing * (28 + Math.random() * 35),
          heavy: v.type === 'truck',
        });
      }
    }

    return sprayEvents;
  }
}
