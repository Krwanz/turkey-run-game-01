// Keyboard + mouse input. One job: turn raw events into game actions and
// remember which keys are held, so gameplay code never touches the DOM.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false };
    this.onAnyKey = null;
    this.onPauseKey = null;
    this.onMuteKey = null;

    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) {
        this.pressed.add(event.code);
        if (this.onAnyKey) this.onAnyKey(event.code);
        if (event.code === 'KeyP' && this.onPauseKey) this.onPauseKey();
        if (event.code === 'KeyM' && this.onMuteKey) this.onMuteKey();
      }
      this.keys.add(event.code);
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));
    window.addEventListener('blur', () => this.keys.clear());

    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.mouse.clicked = true;
      if (this.onAnyKey) this.onAnyKey('Pointer');
    });
  }

  held(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  wasPressed(...codes) {
    return codes.some((code) => this.pressed.has(code));
  }

  jumpPressed() {
    return this.wasPressed('Space', 'ArrowUp', 'KeyW');
  }

  hidePressed() {
    return this.wasPressed('ArrowDown', 'KeyS', 'KeyH');
  }

  sprintHeld() {
    return this.held('ShiftLeft', 'ShiftRight');
  }

  leftHeld() {
    return this.held('ArrowLeft', 'KeyA');
  }

  rightHeld() {
    return this.held('ArrowRight', 'KeyD');
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }
}
