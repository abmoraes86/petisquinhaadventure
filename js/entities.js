window.PA = window.PA || {};

PA.Utils = {
  hit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  },

  clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  },
};

PA.Particles = class Particles {
  constructor() {
    this.items = [];
  }

  burst(x, y, amount, kind = "dust") {
    for (let i = 0; i < amount; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 70 + Math.random() * 190;
      this.items.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 40,
        life: .42 + Math.random() * .42,
        size: 2 + Math.random() * 4,
        kind,
      });
    }
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 360 * dt;
      if (p.life <= 0) this.items.splice(i, 1);
    }
  }
};

PA.Player = class Player {
  constructor() {
    this.reset();
  }

  reset() {
    const cfg = PA.CONFIG;
    this.x = 110;
    this.y = cfg.GROUND_Y - 58;
    this.w = 62;
    this.h = 58;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = false;
    this.hp = 4;
    this.fish = 0;
    this.invuln = 0;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.animTime = 0;
    this.currentAnim = "idle";
  }

  rect() {
    // Hitbox intencionalmente menor que o sprite visual: evita colisão injusta e corrige a sensação de flutuação.
    return { x: this.x + 7, y: this.y + 8, w: this.w - 14, h: this.h - 8 };
  }

  hurt() {
    if (this.invuln > 0) return false;
    this.hp -= 1;
    this.invuln = 1.15;
    this.vy = -330;
    this.vx = -this.facing * 250;
    return true;
  }

  chooseAnimation() {
    if (this.invuln > 0) return "hurt";
    if (!this.grounded && this.vy < 0) return "jump";
    if (!this.grounded && this.vy >= 0) return "fall";
    if (Math.abs(this.vx) > 30) return "run";
    return "idle";
  }

  update(dt, input, solids, platforms, particles) {
    const cfg = PA.CONFIG;
    this.animTime += dt;
    this.invuln = Math.max(0, this.invuln - dt);

    const accel = this.grounded ? cfg.PLAYER_ACCEL : cfg.PLAYER_ACCEL * 0.52;
    if (input.left) {
      this.vx -= accel * dt;
      this.facing = -1;
    }
    if (input.right) {
      this.vx += accel * dt;
      this.facing = 1;
    }
    if (!input.left && !input.right) {
      this.vx *= Math.pow(this.grounded ? 0.80 : 0.94, dt * 60);
    }

    this.vx = PA.Utils.clamp(this.vx, -cfg.PLAYER_MAX_SPEED, cfg.PLAYER_MAX_SPEED);

    this.coyote = this.grounded ? cfg.PLAYER_COYOTE_TIME : Math.max(0, this.coyote - dt);
    this.jumpBuffer = input.justJump ? cfg.PLAYER_JUMP_BUFFER : Math.max(0, this.jumpBuffer - dt);

    if (this.jumpBuffer > 0 && (this.grounded || this.coyote > 0)) {
      this.vy = cfg.PLAYER_JUMP;
      this.grounded = false;
      this.coyote = 0;
      this.jumpBuffer = 0;
      particles?.burst(this.x + this.w / 2, this.y + this.h, 9, "dust");
      PA.Audio?.play("jump");
    }

    if (!input.jump && this.vy < -90) {
      this.vy += cfg.GRAVITY * 0.65 * dt;
    }

    this.vy += cfg.GRAVITY * dt;
    this.vy = Math.min(this.vy, 900);
    this.moveAndCollide(dt, solids, platforms);
    this.currentAnim = this.chooseAnimation();
  }

  moveAndCollide(dt, solids, platforms) {
    const cfg = PA.CONFIG;
    const all = [...solids, ...platforms];
    this.grounded = false;

    this.x += this.vx * dt;
    let r = this.rect();
    for (const s of all) {
      if (!PA.Utils.hit(r, s)) continue;
      if (this.vx > 0) this.x = s.x - this.w + 7;
      if (this.vx < 0) this.x = s.x + s.w - 7;
      this.vx = 0;
      r = this.rect();
    }

    this.y += this.vy * dt;
    r = this.rect();

    if (this.y + this.h >= cfg.GROUND_Y) {
      this.y = cfg.GROUND_Y - this.h;
      this.vy = 0;
      this.grounded = true;
    }

    for (const s of all) {
      if (!PA.Utils.hit(r, s)) continue;
      const previousBottom = this.y + this.h - this.vy * dt;
      if (this.vy > 0 && previousBottom <= s.y + 12) {
        this.y = s.y - this.h;
        this.vy = 0;
        this.grounded = true;
      } else if (this.vy < 0) {
        this.y = s.y + s.h - 8;
        this.vy = 0;
      }
      r = this.rect();
    }

    this.x = PA.Utils.clamp(this.x, 0, cfg.WORLD_WIDTH - this.w - 10);
  }
};
