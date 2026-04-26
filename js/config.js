window.PA = window.PA || {};

PA.CONFIG = {
  WIDTH: 1280,
  HEIGHT: 720,
  WORLD_WIDTH: 8700,
  GROUND_Y: 610,
  GRAVITY: 1720,
  PLAYER_MAX_SPEED: 292,
  PLAYER_ACCEL: 2050,
  PLAYER_JUMP: -625,
  PLAYER_COYOTE_TIME: 0.10,
  PLAYER_JUMP_BUFFER: 0.12,
  DEBUG_HITBOXES: false,
};

PA.SPRITES = {
  cat: {
    image: "cat",
    cellW: 180,
    cellH: 140,
    cols: 6,
    drawW: 134,
    drawH: 110,
    footOffset: 24,
    animations: {
      idle:   { frames: [0], fps: 1 },
      run:    { frames: [4, 5, 6, 7, 8, 9], fps: 12 },
      jump:   { frames: [10, 11], fps: 6 },
      fall:   { frames: [12, 13], fps: 6 },
      hurt:   { frames: [14, 15], fps: 8 },
      crouch: { frames: [16, 17], fps: 5 },
    },
  },

  rat: {
    image: "rat",
    layout: [4, 6, 4, 4],
    drawW: 96,
    drawH: 74,
    footOffset: 14,
    animations: {
      idle: { frames: [0, 1, 2, 3], fps: 5 },
      run:  { frames: [4, 5, 6, 7, 8, 9], fps: 13 },
      atk:  { frames: [10, 11, 12, 13], fps: 10 },
      hurt: { frames: [14, 15, 16, 17], fps: 8 },
    },
  },

  ratStrong: {
    image: "ratStrong",
    layout: [4, 6, 4, 4],
    drawW: 116,
    drawH: 90,
    footOffset: 16,
    animations: {
      idle: { frames: [0, 1, 2, 3], fps: 4 },
      run:  { frames: [4, 5, 6, 7, 8, 9], fps: 10 },
      atk:  { frames: [10, 11, 12, 13], fps: 8 },
      hurt: { frames: [14, 15, 16, 17], fps: 7 },
    },
  },

  ratBoss: {
    image: "ratBoss",
    layout: [4, 6, 4, 4],
    drawW: 154,
    drawH: 118,
    footOffset: 18,
    animations: {
      idle: { frames: [0, 1, 2, 3], fps: 3 },
      run:  { frames: [4, 5, 6, 7, 8, 9], fps: 7 },
      atk:  { frames: [10, 11, 12, 13], fps: 6 },
      hurt: { frames: [14, 15, 16, 17], fps: 5 },
    },
  },

  fish: {
    image: "fish",
    cols: 4,
    rows: 3,
    drawW: 44,
    drawH: 32,
    footOffset: 0,
    animations: {
      idle:  { frames: [0, 1, 2, 3], fps: 5 },
      shine: { frames: [4, 5, 6, 7], fps: 8 },
      pop:   { frames: [8, 9, 10, 11], fps: 12 },
    },
  },
};
