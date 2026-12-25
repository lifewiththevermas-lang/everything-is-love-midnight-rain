export class PoliceVan {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 1860;
    this.minX = 960;
    this.maxX = 4820;
    this.facing = -1; // Starts heading west so player meets Officer Carolina early on the route
    this.baseSpeed = 86;
    this.vx = -this.baseSpeed;
    this.wheelAngle = 0;
    this.lightTime = 0;
    this.waveTimer = 0;
    this.headlightFlash = 0;
    this.pauseTimer = 0;
    this.coffeeCheckedIn = false;
  }

  triggerGreeting() {
    this.waveTimer = 3.2;
    this.headlightFlash = 1.4;
    this.pauseTimer = 1.6;
  }

  update(dt, scooterX) {
    this.lightTime += dt;
    this.waveTimer = Math.max(0, this.waveTimer - dt);
    this.headlightFlash = Math.max(0, this.headlightFlash - dt);

    if (this.pauseTimer > 0) {
      this.pauseTimer = Math.max(0, this.pauseTimer - dt);
      this.vx *= Math.max(0, 1 - dt * 5);
    } else {
      // Gently slow down when Mr. Homemaker pulls right alongside so greeting feels effortless
      const dist = Math.abs(this.x - scooterX);
      const speedScale = dist < 130 ? 0.35 : 1.0;
      const targetVx = this.facing * this.baseSpeed * speedScale;
      this.vx += (targetVx - this.vx) * Math.min(1, dt * 4);
    }

    this.x += this.vx * dt;
    this.wheelAngle += (this.vx * dt) / 16;

    if (this.x <= this.minX) {
      this.x = this.minX;
      this.facing = 1;
      this.pauseTimer = 1.4;
    } else if (this.x >= this.maxX) {
      this.x = this.maxX;
      this.facing = -1;
      this.pauseTimer = 1.4;
    }
  }
}
