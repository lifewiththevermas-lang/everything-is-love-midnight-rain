export class InputManager {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();

    const preventCodes = new Set([
      'Space',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
    ]);

    window.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (preventCodes.has(e.code)) {
        e.preventDefault();
      }
      if (!this.down.has(e.code)) {
        this.pressed.add(e.code);
      }
      this.down.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.down.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.down.clear();
      this.pressed.clear();
    });
  }

  // Programmatic hold / tap triggers for on-screen touch pedals & buttons
  setVirtualDown(code, isDown) {
    if (isDown) {
      if (!this.down.has(code)) {
        this.pressed.add(code);
      }
      this.down.add(code);
    } else {
      this.down.delete(code);
    }
  }

  triggerVirtualPress(code) {
    this.pressed.add(code);
  }

  releaseAllVirtual() {
    this.down.clear();
    this.pressed.clear();
  }

  isDown(...codes) {
    return codes.some((c) => this.down.has(c));
  }

  consume(...codes) {
    for (const c of codes) {
      if (this.pressed.has(c)) {
        this.pressed.delete(c);
        return true;
      }
    }
    return false;
  }

  clearPressed() {
    this.pressed.clear();
  }

  get moveLeft() {
    return this.isDown('ArrowLeft', 'KeyA');
  }

  get moveRight() {
    return this.isDown('ArrowRight', 'KeyD');
  }

  get brake() {
    return this.isDown('ArrowDown', 'KeyS', 'Space');
  }

  consumeHop() {
    return this.consume('ArrowUp', 'KeyW');
  }

  consumeInteract() {
    return this.consume('KeyE', 'Enter');
  }

  consumeHonk() {
    return this.consume('KeyH');
  }

  consumeMap() {
    return this.consume('KeyM');
  }

  consumeEscape() {
    return this.consume('Escape');
  }

  consumeMute() {
    return this.consume('KeyN');
  }

  consumeStrum() {
    return this.consume('Space', 'KeyJ', 'KeyK', 'Enter');
  }
}
