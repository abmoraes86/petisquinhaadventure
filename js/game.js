window.PA = window.PA || {};

PA.STORY = [
  {
    title: "ANTES DO LAR",
    text: [
      "Petisquinha era uma gatinha preta de olhos atentos, pequena demais para a noite e corajosa demais para desistir.",
      "A cidade havia esquecido seus becos: sacos rasgados, muros quebrados, ratos famintos e luzes tremendo no escuro.",
      "Mesmo cansada, ela seguia em silêncio. Não procurava tesouros. Procurava um lugar onde seu miado fosse ouvido."
    ],
    footer: "O chamado da heroína: sobreviver sem deixar a ternura morrer."
  },
  {
    title: "A PRIMEIRA PROVA",
    text: [
      "Na rua abandonada, cada obstáculo é maior do que parece: caixas velhas, barreiras, sombras e inimigos que tentam empurrá-la de volta.",
      "Os peixes espalhados pelo caminho são pequenos sinais de esperança. Eles lembram Petisquinha de que ainda existe cuidado no mundo.",
      "A jornada começa onde quase ninguém olha: no chão frio da cidade, quando uma gata decide continuar."
    ],
    footer: "Colete peixes, salte com precisão e avance sem pressa."
  },
  {
    title: "FASE 1 — A CIDADE ESQUECIDA",
    text: [
      "Petisquinha atravessa a parte mais suja e abandonada da cidade, mas cada passo a aproxima de uma vida nova.",
      "No fim do beco, um rato maior guarda a passagem. Ele representa o medo da rua, a fome e tudo aquilo que tentou fazê-la desistir.",
      "Para seguir rumo à adoção, Petisquinha precisa provar que sua coragem é maior que a noite."
    ],
    footer: "Vença o guardião do beco e abra o primeiro caminho até o lar."
  }
]

PA.Game = class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new PA.Renderer(canvas, PA.Assets);
    this.player = new PA.Player();
    this.particles = new PA.Particles();
    this.state = "title";
    this.introPage = 0;
    this.cameraX = 0;
    this.last = performance.now();
    this.shake = 0;
    this.phaseBanner = 0;
  }

  start() {
    PA.Input.bind();
    requestAnimationFrame((now) => this.loop(now));
  }

  setState(next) {
    if (this.state === next) return;
    this.state = next;

    if (next === "running") {
      this.phaseBanner = 4.5;
      PA.Audio?.startAmbience();
    }

    if (next === "gameover") {
      PA.Audio?.stopAmbience();
      PA.Audio?.play("gameover");
    }

    if (next === "win") {
      PA.Audio?.stopAmbience();
      PA.Audio?.play("win");
    }
  }

  reset() {
    this.player.reset();
    this.particles.items.length = 0;
    PA.Level.reset();
    this.cameraX = 0;
    this.shake = 0;
    PA.Audio?.play("start");
    this.setState("running");
  }

  update(dt) {
    PA.Input.update();

    if (this.state === "title") {
      if (PA.Input.justStart) {
        PA.Audio?.resume();
        PA.Audio?.play("start");
        this.introPage = 0;
        this.setState("intro");
      }
      return;
    }

    if (this.state === "intro") {
      if (PA.Input.justStart) {
        if (this.introPage < PA.STORY.length - 1) {
          this.introPage += 1;
          PA.Audio?.play("page");
        } else {
          this.reset();
        }
      }
      return;
    }

    if (this.state === "gameover" || this.state === "win") {
      if (PA.Input.justStart) this.reset();
      return;
    }

    this.player.update(dt, PA.Input, PA.Level.solids, PA.Level.platforms, this.particles);
    this.updateCollectables(dt);
    this.updateEnemies(dt);
    this.applyBossGate();
    this.particles.update(dt);
    this.updateCamera(dt);
    this.phaseBanner = Math.max(0, this.phaseBanner - dt);

    if (this.player.y > PA.CONFIG.HEIGHT + 120) {
      this.player.hp = 0;
    }

    if (this.player.hp <= 0) this.setState("gameover");
    if (PA.Level.bossDefeated() && this.player.x > PA.CONFIG.WORLD_WIDTH - 220) this.setState("win");
  }

  applyBossGate() {
    const bossAlive = PA.Level.enemies.some((enemy) => enemy.boss && enemy.alive);
    if (!bossAlive) return;
    const gateX = 8425;
    if (this.player.x > gateX) {
      this.player.x = gateX;
      this.player.vx = Math.min(0, this.player.vx);
    }
  }

  updateCollectables(dt) {
    for (const f of PA.Level.fish) {
      f.anim += dt;
      if (f.taken) continue;
      const item = { x: f.x - 22, y: f.y - 18, w: 44, h: 36 };
      if (PA.Utils.hit(this.player.rect(), item)) {
        f.taken = true;
        this.player.fish += 1;
        if (this.player.fish % 4 === 0 && this.player.hp < 4) {
          this.player.hp += 1;
          this.particles.burst(f.x, f.y - 12, 26, "heal");
        }
        this.particles.burst(f.x, f.y, 18, "fish");
        PA.Audio?.play("fish");
      }
    }
  }

  updateEnemies(dt) {
    for (const e of PA.Level.enemies) {
      if (!e.alive) continue;
      e.anim += dt;
      e.hitFlash = Math.max(0, (e.hitFlash || 0) - dt);
      e.stompCooldown = Math.max(0, (e.stompCooldown || 0) - dt);

      e.x += e.vx * dt;
      if (e.x < e.min) {
        e.x = e.min;
        e.vx = Math.abs(e.vx);
      }
      if (e.x > e.max) {
        e.x = e.max;
        e.vx = -Math.abs(e.vx);
      }

      const playerRect = this.player.rect();

      // Boss: zona de pisão mais clara e justa. Encostar de lado ainda machuca,
      // mas cair por cima agora registra o golpe antes do dano lateral.
      if (e.boss) {
        const stompRect = { x: e.x + 10, y: e.y - 18, w: e.w - 20, h: 44 };
        const falling = this.player.vy > 120;
        const playerBottom = playerRect.y + playerRect.h;
        const closeToTop = playerBottom <= e.y + 32;
        if (falling && closeToTop && e.stompCooldown <= 0 && PA.Utils.hit(playerRect, stompRect)) {
          this.hitEnemy(e);
          continue;
        }
      }

      const insetX = e.boss ? 30 : 8;
      const insetY = e.boss ? 22 : 6;
      const enemyRect = { x: e.x + insetX, y: e.y + insetY, w: e.w - insetX * 2, h: e.h - insetY };
      if (!PA.Utils.hit(playerRect, enemyRect)) continue;

      const playerWasAbove = this.player.y + this.player.h - this.player.vy * dt <= e.y + (e.boss ? 24 : 16);
      if (this.player.vy > 130 && playerWasAbove && e.hitFlash <= 0 && e.stompCooldown <= 0) {
        this.hitEnemy(e);
      } else if (e.hitFlash <= 0 && this.player.hurt()) {
        this.shake = e.boss ? 16 : 12;
        this.particles.burst(this.player.x + this.player.w / 2, this.player.y + 28, e.boss ? 22 : 14, "hit");
        PA.Audio?.play("hurt");
      }
    }
  }

  hitEnemy(e) {
    e.hp -= 1;
    e.hitFlash = e.boss ? 0.50 : 0.42;
    e.stompCooldown = e.boss ? 0.55 : 0.18;
    this.player.vy = e.boss ? -520 : -420;
    this.player.vx *= e.boss ? 0.22 : 0.35;
    this.particles.burst(e.x + e.w / 2, e.y + 12, e.boss ? 34 : 20, "hit");
    this.shake = e.boss ? 10 : 6;
    PA.Audio?.play("stomp");

    if (e.hp <= 0) {
      e.alive = false;
      this.particles.burst(e.x + e.w / 2, e.y + e.h / 2, e.boss ? 60 : 24, "hit");
      if (e.boss) PA.Audio?.play("bossDown");
    } else {
      const dir = Math.sign(e.vx || 1);
      e.vx = -dir * Math.abs(e.boss ? 72 : e.vx || 90);
    }
  }

  updateCamera(dt) {
    const target = this.player.x + this.player.w / 2 - PA.CONFIG.WIDTH * 0.42;
    const max = PA.CONFIG.WORLD_WIDTH - PA.CONFIG.WIDTH;
    this.cameraX += (PA.Utils.clamp(target, 0, max) - this.cameraX) * Math.min(1, dt * 5.4);
  }

  render() {
    const r = this.renderer;
    r.clear();

    if (this.state === "title") {
      r.drawTitle();
      return;
    }

    if (this.state === "intro") {
      r.drawIntro(PA.STORY[this.introPage], this.introPage + 1, PA.STORY.length);
      return;
    }

    r.drawBackground(this.cameraX);

    const ctx = r.ctx;
    ctx.save();
    if (this.shake > 0) {
      this.shake *= 0.86;
      ctx.translate((Math.random() - .5) * this.shake, (Math.random() - .5) * this.shake);
    }
    r.drawWorld(PA.Level, this.player, this.cameraX, this.particles);
    ctx.restore();
    r.drawScreenVignette();
    r.drawHud(this.player);
    r.drawMissionHint(this.player, PA.Level);
    if (this.phaseBanner > 0) r.drawPhaseBanner(this.phaseBanner);

    if (this.state === "gameover") r.drawEnd("FIM DE JOGO", "Petisquinha respira fundo e tenta de novo.");
    if (this.state === "win") r.drawEnd("FASE CONCLUÍDA", `Petisquinha venceu o beco. Peixes: ${this.player.fish}/${PA.Level.fish.length}`);
  }

  loop(now) {
    const dt = Math.min(0.033, (now - this.last) / 1000);
    this.last = now;
    this.update(dt);
    this.render();
    requestAnimationFrame((next) => this.loop(next));
  }
};

window.addEventListener("load", async () => {
  try {
    await PA.Assets.load();
    const canvas = document.getElementById("game");
    const game = new PA.Game(canvas);
    game.start();
  } catch (error) {
    console.error(error);
    alert("Erro ao carregar os assets do jogo. Verifique se a pasta assets está junto do index.html.");
  }
});
