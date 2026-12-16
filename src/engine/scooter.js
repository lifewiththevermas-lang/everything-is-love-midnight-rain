import { OBSTACLES, WORLD_WIDTH } from '../data/shiftData.js';

export class Scooter {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 540;
    this.vx = 0;
    this.facing = 1;
    this.hopY = 0;
    this.hopVy = 0;
    this.hopCooldown = 0;
    this.wheelAngle = 0;
    this.leanAngle = 0;
    this.bagBounceY = 0;
    this.bagBounceVy = 0;
    this.bagFlashTimer = 0;
    this.brakeJoltCooldown = 0;
    this.obstacleCooldowns = new Map();

    // Live Delivery Bag State
    this.carryingFood = false;
    this.foodTemp = 100;
    this.packaging = 100;
    this.coolRate = 1.0;
    this.fragility = 1.0;
    this.dishType = 'wrapped';
    this.puddleSensitivity = 1.0;
    this.honkPulse = 0;
    this.headlightFlash = 0;
  }

  triggerHonk() {
    this.honkPulse = 1.0;
    this.headlightFlash = 0.55;
  }

  loadFood({ temp = 100, coolRate = 1.0, fragility = 1.0, dishType = 'wrapped', puddleSensitivity = 1.0 }) {
    this.carryingFood = true;
    this.foodTemp = temp;
    this.packaging = 100;
    this.coolRate = coolRate;
    this.fragility = fragility;
    this.dishType = dishType;
    this.puddleSensitivity = puddleSensitivity;
    this.bagBounceVy = -45;
  }

  unloadFood() {
    const result = {
      foodTemp: Math.round(this.foodTemp),
      packaging: Math.round(this.packaging),
    };
    this.carryingFood = false;
    return result;
  }

  applyStreetPauseCooling(seconds = 2.6) {
    if (!this.carryingFood) return;
    this.foodTemp = Math.max(15, this.foodTemp - this.coolRate * seconds);
  }

  triggerBagFlash(duration = 0.48) {
    this.bagFlashTimer = Math.max(this.bagFlashTimer, duration);
  }

  update(dt, input, rainIntensity = 1.0) {
    const events = [];
    const maxSpeed = 345;
    const accel = 520;
    const coastDrag = 290;
    const softBrakeDrag = 620;

    // Cooldowns
    this.hopCooldown = Math.max(0, this.hopCooldown - dt);
    this.brakeJoltCooldown = Math.max(0, this.brakeJoltCooldown - dt);
    this.honkPulse = Math.max(0, this.honkPulse - dt * 2.4);
    this.headlightFlash = Math.max(0, this.headlightFlash - dt);
    this.bagFlashTimer = Math.max(0, this.bagFlashTimer - dt);

    for (const [key, val] of this.obstacleCooldowns.entries()) {
      if (val - dt <= 0) this.obstacleCooldowns.delete(key);
      else this.obstacleCooldowns.set(key, val - dt);
    }

    // Horizontal throttle & smooth arcade balance
    const right = input.moveRight;
    const left = input.moveLeft;
    const braking = input.brake;

    if (braking) {
      // Check harsh braking from high speed while carrying food
      if (Math.abs(this.vx) > 255 && this.carryingFood && this.brakeJoltCooldown <= 0) {
        this.brakeJoltCooldown = 0.85;
        const loss = 4.2 * this.fragility;
        this.packaging = Math.max(12, this.packaging - loss);
        this.bagBounceVy = -110;
        this.triggerBagFlash(0.45);
        events.push({ type: 'jolt', x: this.x, text: 'Easy on the brake!' });
      }

      if (this.vx > 0) {
        this.vx = Math.max(0, this.vx - softBrakeDrag * dt);
      } else if (this.vx < 0) {
        this.vx = Math.min(0, this.vx + softBrakeDrag * dt);
      }
    } else if (right && !left) {
      if (this.vx < -40) {
        this.vx += softBrakeDrag * dt;
      } else {
        this.vx = Math.min(maxSpeed, this.vx + accel * dt);
      }
      this.facing = 1;
    } else if (left && !right) {
      if (this.vx > 40) {
        this.vx -= softBrakeDrag * dt;
      } else {
        this.vx = Math.max(-maxSpeed, this.vx - accel * dt);
      }
      this.facing = -1;
    } else {
      // Smooth coast
      if (this.vx > 0) {
        this.vx = Math.max(0, this.vx - coastDrag * dt);
      } else if (this.vx < 0) {
        this.vx = Math.min(0, this.vx + coastDrag * dt);
      }
    }

    // Friendly scooter hop (W / Up) to clear puddles & topes
    if (input.consumeHop() && this.hopY <= 0.5 && this.hopCooldown <= 0) {
      this.hopVy = 325;
      this.hopCooldown = 0.52;
      this.bagBounceVy = -55;
      events.push({ type: 'hop', x: this.x });
    }

    // Integrate hop physics
    if (this.hopY > 0 || this.hopVy > 0) {
      this.hopY += this.hopVy * dt;
      this.hopVy -= 1180 * dt;
      if (this.hopY <= 0) {
        this.hopY = 0;
        this.hopVy = 0;
        this.bagBounceVy = 48;
      }
    }

    // Integrate x and clamp to town street
    this.x += this.vx * dt;
    if (this.x < 130) {
      this.x = 130;
      this.vx = Math.max(0, this.vx);
    } else if (this.x > WORLD_WIDTH - 130) {
      this.x = WORLD_WIDTH - 130;
      this.vx = Math.min(0, this.vx);
    }

    // Visual secondary motion
    this.wheelAngle += (this.vx * dt) / 14;
    const targetLean = (this.vx / maxSpeed) * 0.08 * (braking ? -1.4 : 1);
    this.leanAngle += (targetLean - this.leanAngle) * Math.min(1, dt * 10);

    // Delivery bag spring physics
    const springK = 190;
    const damping = 13;
    const springAcc = -springK * this.bagBounceY - damping * this.bagBounceVy;
    this.bagBounceVy += springAcc * dt;
    this.bagBounceY += this.bagBounceVy * dt;

    // Ambient rain cooling while carrying food (cozy pacing)
    if (this.carryingFood) {
      const windChill = 1 + (Math.abs(this.vx) / maxSpeed) * 0.12;
      this.foodTemp = Math.max(15, this.foodTemp - this.coolRate * 0.78 * rainIntensity * windChill * dt);
    }

    // Obstacle checks (puddles, topes, loose cobblestones)
    const speed = Math.abs(this.vx);
    for (const obs of OBSTACLES) {
      const halfW = obs.width * 0.5;
      if (Math.abs(this.x - obs.x) < halfW + 12) {
        if (obs.type === 'puddle') {
          if (this.hopY < 8 && speed > 105 && !this.obstacleCooldowns.has(obs.id)) {
            this.obstacleCooldowns.set(obs.id, 1.2);
            if (this.carryingFood) {
              this.foodTemp = Math.max(15, this.foodTemp - 4.5 * this.puddleSensitivity * obs.severity);
              this.packaging = Math.max(12, this.packaging - 3.0 * this.puddleSensitivity * this.fragility * obs.severity);
              this.triggerBagFlash(0.5);
            }
            this.bagBounceVy = -(62 + 48 * this.puddleSensitivity);
            const splashMsg = !this.carryingFood
              ? 'Splash!'
              : this.dishType === 'liquid'
                ? 'Hot broth sloshed! -Temp -Pack'
                : this.dishType === 'wrapped'
                  ? 'Wrapped snug — light splash!'
                  : 'Warm sauce jostled! -Temp';
            events.push({
              type: 'splash',
              x: this.x,
              text: splashMsg,
            });
          } else if (this.hopY >= 12 && speed > 110 && !this.obstacleCooldowns.has(obs.id)) {
            this.obstacleCooldowns.set(obs.id, 1.2);
            events.push({ type: 'clean_hop', x: this.x, text: 'Clean hop!' });
          }
        } else if (obs.type === 'tope') {
          if (this.hopY < 10 && speed > 165 && !this.obstacleCooldowns.has(obs.id)) {
            this.obstacleCooldowns.set(obs.id, 1.2);
            if (this.carryingFood) {
              this.packaging = Math.max(12, this.packaging - 10.5 * this.fragility * obs.severity);
              this.triggerBagFlash(0.58);
            }
            this.bagBounceVy = -155;
            events.push({
              type: 'bump',
              x: this.x,
              text: this.carryingFood ? 'Hard tope bump! -Packaging' : 'Bump!',
            });
          } else if (this.hopY >= 12 && speed > 165 && !this.obstacleCooldowns.has(obs.id)) {
            this.obstacleCooldowns.set(obs.id, 1.2);
            events.push({ type: 'clean_hop', x: this.x, text: 'Smooth over tope!' });
          }
        } else if (obs.type === 'cobble') {
          if (this.hopY < 6 && speed > 245 && this.carryingFood) {
            this.packaging = Math.max(12, this.packaging - 4.0 * this.fragility * dt);
            this.bagBounceVy += (Math.sin(performance.now() * 0.04) * 260) * dt;
          }
        }
      }
    }

    return events;
  }

  get speedRatio() {
    return Math.min(1, Math.abs(this.vx) / 345);
  }
}
