window.PA = window.PA || {};

PA.Input = {
  keys: new Set(),
  left: false,
  right: false,
  jump: false,
  justJump: false,
  start: false,
  justStart: false,
  pointerStart: false,

  bind() {
    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      if (["arrowleft", "arrowright", "arrowup", " ", "a", "d", "w", "enter"].includes(key)) {
        event.preventDefault();
      }
      this.keys.add(key);
      PA.Audio?.resume();
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.key.toLowerCase());
    });

    window.addEventListener("pointerdown", () => {
      this.pointerStart = true;
      PA.Audio?.resume();
    });
  },

  update() {
    const oldJump = this.jump;
    const oldStart = this.start;

    this.left = this.keys.has("a") || this.keys.has("arrowleft");
    this.right = this.keys.has("d") || this.keys.has("arrowright");
    this.jump = this.keys.has(" ") || this.keys.has("w") || this.keys.has("arrowup");

    const pressedStart = this.keys.has("enter") || this.keys.has(" ") || this.pointerStart;
    this.justJump = this.jump && !oldJump;
    this.start = pressedStart;
    this.justStart = pressedStart && !oldStart;
    this.pointerStart = false;
  },
};
