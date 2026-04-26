window.PA = window.PA || {};

PA.Level = {
  solids: [
    { x: 860,  y: 520, w: 245, h: 90,  type: "barrierA" },
    { x: 1380, y: 546, w: 112, h: 64,  type: "crate" },
    { x: 1830, y: 520, w: 255, h: 90,  type: "barrierB" },
    { x: 2700, y: 520, w: 260, h: 90,  type: "barrierA" },
    { x: 3360, y: 546, w: 112, h: 64,  type: "crate" },
    { x: 3920, y: 520, w: 255, h: 90,  type: "barrierB" },
    { x: 4750, y: 520, w: 270, h: 90,  type: "barrierA" },
    { x: 5450, y: 546, w: 112, h: 64,  type: "crate" },
    { x: 6030, y: 520, w: 260, h: 90,  type: "barrierB" },
    { x: 6880, y: 520, w: 275, h: 90,  type: "barrierA" },
    { x: 7470, y: 546, w: 112, h: 64,  type: "crate" },
    { x: 7910, y: 520, w: 285, h: 90,  type: "barrierB" },
  ],

  platforms: [],

  props: [
    { x: 620,  y: 523, w: 92,  h: 84,  type: "bagSingle" },
    { x: 1180, y: 523, w: 135, h: 86,  type: "bagsDouble" },
    { x: 1570, y: 523, w: 92,  h: 84,  type: "bagSingle" },
    { x: 2440, y: 523, w: 135, h: 86,  type: "bagsDouble" },
    { x: 3120, y: 523, w: 92,  h: 84,  type: "bagSingle" },
    { x: 4280, y: 523, w: 135, h: 86,  type: "bagsDouble" },
    { x: 5220, y: 523, w: 92,  h: 84,  type: "bagSingle" },
    { x: 6490, y: 523, w: 135, h: 86,  type: "bagsDouble" },
    { x: 7300, y: 523, w: 92,  h: 84,  type: "bagSingle" },
  ],

  fish: [
    { x: 350,  y: 530, taken: false, anim: 0 },
    { x: 980,  y: 485, taken: false, anim: 0 },
    { x: 1425, y: 500, taken: false, anim: 0 },
    { x: 1880, y: 485, taken: false, anim: 0 },
    { x: 2550, y: 530, taken: false, anim: 0 },
    { x: 2820, y: 485, taken: false, anim: 0 },
    { x: 3410, y: 500, taken: false, anim: 0 },
    { x: 4010, y: 485, taken: false, anim: 0 },
    { x: 4680, y: 530, taken: false, anim: 0 },
    { x: 4890, y: 485, taken: false, anim: 0 },
    { x: 5505, y: 500, taken: false, anim: 0 },
    { x: 6110, y: 485, taken: false, anim: 0 },
    { x: 6910, y: 485, taken: false, anim: 0 },
    { x: 7500, y: 500, taken: false, anim: 0 },
    { x: 8130, y: 485, taken: false, anim: 0 },
  ],

  enemies: [
    { type: "rat",       x: 620,  y: 574, w: 56,  h: 36, min: 560,  max: 790,  vx: 90,  hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 1060, y: 574, w: 56,  h: 36, min: 980,  max: 1265, vx: 96,  hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 1510, y: 574, w: 56,  h: 36, min: 1320, max: 1750, vx: 98,  hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 1985, y: 574, w: 56,  h: 36, min: 1900, max: 2140, vx: 94,  hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "ratStrong", x: 2330, y: 552, w: 72,  h: 58, min: 2200, max: 2580, vx: 74,  hp: 2, maxHp: 2, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 2860, y: 574, w: 56,  h: 36, min: 2760, max: 3040, vx: 104, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 3230, y: 574, w: 56,  h: 36, min: 3050, max: 3500, vx: 102, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 3720, y: 574, w: 56,  h: 36, min: 3600, max: 3860, vx: 102, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "ratStrong", x: 4260, y: 552, w: 72,  h: 58, min: 4140, max: 4540, vx: 76,  hp: 2, maxHp: 2, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 5060, y: 574, w: 56,  h: 36, min: 4940, max: 5200, vx: 108, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 5320, y: 574, w: 56,  h: 36, min: 5150, max: 5680, vx: 106, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 5840, y: 574, w: 56,  h: 36, min: 5720, max: 5960, vx: 110, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "ratStrong", x: 6380, y: 552, w: 72,  h: 58, min: 6200, max: 6650, vx: 78,  hp: 2, maxHp: 2, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 7000, y: 574, w: 56,  h: 36, min: 6900, max: 7180, vx: 114, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 7420, y: 574, w: 56,  h: 36, min: 7250, max: 7730, vx: 110, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "rat",       x: 7830, y: 574, w: 56,  h: 36, min: 7720, max: 7970, vx: 116, hp: 1, maxHp: 1, alive: true, anim: 0, hitFlash: 0 },
    { type: "ratBoss", boss: true, x: 8190, y: 510, w: 118, h: 100, min: 8040, max: 8460, vx: 64, hp: 6, maxHp: 6, alive: true, anim: 0, hitFlash: 0, stompCooldown: 0 },
  ],

  bossDefeated() { return !this.enemies.some((enemy) => enemy.boss && enemy.alive); },

  reset() {
    this.fish.forEach((item) => { item.taken = false; item.anim = 0; });
    this.enemies.forEach((enemy) => {
      enemy.alive = true;
      enemy.anim = 0;
      enemy.hp = enemy.maxHp || 1;
      enemy.hitFlash = 0;
      enemy.stompCooldown = 0;
    });
  },
};
