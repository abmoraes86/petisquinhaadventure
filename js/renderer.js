window.PA = window.PA || {};

PA.Renderer = class Renderer {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.assets = assets;
  }

  clear() {
    this.ctx.clearRect(0, 0, PA.CONFIG.WIDTH, PA.CONFIG.HEIGHT);
  }

  isVisible(x, w, cameraX, margin = 280) {
    return x + w > cameraX - margin && x < cameraX + PA.CONFIG.WIDTH + margin;
  }

  drawBackground() {
    const ctx = this.ctx;
    ctx.fillStyle = "#101b2a";
    ctx.fillRect(0, 0, PA.CONFIG.WIDTH, PA.CONFIG.HEIGHT);
  }

  drawWorld(level, player, cameraX, particles) {
    const ctx = this.ctx;
    const snapCameraX = Math.round(cameraX);
    ctx.save();
    ctx.translate(-snapCameraX, 0);

    this.drawRepeatedStageBackground(cameraX);
    this.drawAtmosphere(cameraX);
    level.props.forEach((p) => { if (this.isVisible(p.x, p.w, cameraX)) this.drawProp(p); });
    level.solids.forEach((s) => { if (this.isVisible(s.x, s.w, cameraX)) this.drawSolid(s); });
    level.platforms.forEach((s) => { if (this.isVisible(s.x, s.w, cameraX)) this.drawSolid(s); });
    level.fish.forEach((f) => { if (!f.taken && this.isVisible(f.x - 40, 80, cameraX)) this.drawCollectibleFish(f); });
    level.enemies.forEach((e) => { if (e.alive && this.isVisible(e.x, e.w, cameraX, 360)) this.drawEnemy(e); });
    this.drawPlayer(player);
    this.drawParticles(particles, cameraX);

    if (PA.CONFIG.DEBUG_HITBOXES) this.drawHitboxes(level, player);
    ctx.restore();
  }

  drawRepeatedStageBackground(cameraX = 0) {
    const ctx = this.ctx;
    const bg = this.assets.images.bg;
    if (!bg) return;

    // Desenha somente a faixa visível do cenário, preservando a imagem original e melhorando a performance.
    const tileW = bg.width;
    const startTile = Math.floor(cameraX / tileW) * tileW;
    const endX = cameraX + PA.CONFIG.WIDTH;

    for (let tileX = startTile; tileX < endX + tileW; tileX += tileW) {
      const visibleLeft = Math.max(cameraX, tileX);
      const visibleRight = Math.min(endX, tileX + tileW);
      const sw = visibleRight - visibleLeft;
      if (sw <= 0) continue;

      const sx = visibleLeft - tileX;
      ctx.drawImage(bg, sx, 0, sw, bg.height, visibleLeft, 0, sw, PA.CONFIG.HEIGHT);
    }
  }

  drawAtmosphere(cameraX = 0) {
    const ctx = this.ctx;
    ctx.save();

    // Luzes quentes no fundo, sem faixas retangulares brancas sobre a tela.
    for (let x = 260; x < PA.CONFIG.WORLD_WIDTH; x += 760) {
      const pulse = 0.62 + Math.sin(performance.now() / 900 + x) * 0.14;
      const g = ctx.createRadialGradient(x, 175, 10, x, 175, 230);
      g.addColorStop(0, `rgba(255, 211, 122, ${0.10 * pulse})`);
      g.addColorStop(1, "rgba(255, 211, 122, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 240, 0, 480, 420);
    }

    // Névoa em elipses suaves, sem linhas horizontais visíveis.
    for (let x = Math.floor(cameraX / 620) * 620 - 360; x < cameraX + PA.CONFIG.WIDTH + 720; x += 620) {
      const y = 330 + Math.sin((x + performance.now() / 36) * 0.01) * 12;
      const g = ctx.createRadialGradient(x + 170, y, 4, x + 170, y, 190);
      g.addColorStop(0, "rgba(190, 205, 212, 0.055)");
      g.addColorStop(0.72, "rgba(190, 205, 212, 0.025)");
      g.addColorStop(1, "rgba(190, 205, 212, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x + 170, y, 220, 42, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawScreenVignette() {
    const ctx = this.ctx;
    const g = ctx.createRadialGradient(640, 350, 220, 640, 350, 780);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.62, "rgba(0,0,0,0.12)");
    g.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, PA.CONFIG.WIDTH, PA.CONFIG.HEIGHT);
  }

  drawImageAsset(name, x, y, w, h) {
    const img = this.assets.images[name];
    if (!img) return;
    this.ctx.drawImage(img, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  drawProp(p) {
    this.drawImageAsset(p.type, p.x, p.y, p.w, p.h);
  }

  drawSolid(s) {
    const asset = s.type === "barrierA" ? "barrierA" : s.type === "barrierB" ? "barrierB" : "crate";
    const visualPad = s.type === "crate" ? 4 : 10;
    this.drawImageAsset(asset, s.x - visualPad, s.y - 8, s.w + visualPad * 2, s.h + 18);
  }

  spriteFrameRect(sheet, index) {
    const img = this.assets.images[sheet.image];
    if (!img) return null;

    if (sheet.cols && sheet.rows) {
      const cw = img.width / sheet.cols;
      const ch = img.height / sheet.rows;
      return { sx: (index % sheet.cols) * cw, sy: Math.floor(index / sheet.cols) * ch, sw: cw, sh: ch };
    }

    if (sheet.cellW && sheet.cellH && sheet.cols) {
      return { sx: (index % sheet.cols) * sheet.cellW, sy: Math.floor(index / sheet.cols) * sheet.cellH, sw: sheet.cellW, sh: sheet.cellH };
    }

    if (sheet.layout) {
      const rowH = img.height / sheet.layout.length;
      let remaining = index;
      for (let row = 0; row < sheet.layout.length; row++) {
        const count = sheet.layout[row];
        if (remaining < count) {
          const cw = img.width / count;
          return { sx: remaining * cw, sy: row * rowH, sw: cw, sh: rowH };
        }
        remaining -= count;
      }
    }
    return null;
  }

  drawSheetFrame(sheet, animName, animTime, x, footY, facing = 1, alpha = 1) {
    const img = this.assets.images[sheet.image];
    const anim = sheet.animations[animName] || sheet.animations.idle;
    const frame = anim.frames[Math.floor(animTime * anim.fps) % anim.frames.length];
    const r = this.spriteFrameRect(sheet, frame);
    if (!img || !r) return;

    const ctx = this.ctx;
    ctx.save();
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(x), Math.round(footY));
    if (facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, -sheet.drawW / 2, -sheet.drawH + sheet.footOffset, sheet.drawW, sheet.drawH);
    ctx.imageSmoothingEnabled = prevSmooth;
    ctx.restore();
  }

  drawSheetCentered(sheet, animName, animTime, x, y, facing = 1, alpha = 1) {
    const img = this.assets.images[sheet.image];
    const anim = sheet.animations[animName] || sheet.animations.idle;
    const frame = anim.frames[Math.floor(animTime * anim.fps) % anim.frames.length];
    const r = this.spriteFrameRect(sheet, frame);
    if (!img || !r) return;

    const ctx = this.ctx;
    ctx.save();
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(x), Math.round(y));
    if (facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, -sheet.drawW / 2, -sheet.drawH / 2, sheet.drawW, sheet.drawH);
    ctx.imageSmoothingEnabled = prevSmooth;
    ctx.restore();
  }

  drawShadow(x, y, w, alpha = 0.28) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#02050a";
    ctx.beginPath();
    ctx.ellipse(x, y, w, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPlayer(player) {
    if (player.invuln > 0 && Math.floor(player.invuln * 18) % 2 === 0) return;
    this.drawShadow(player.x + player.w / 2, player.y + player.h - 3, 42, 0.34);
    this.drawSheetFrame(PA.SPRITES.cat, player.currentAnim, player.animTime, player.x + player.w / 2, player.y + player.h, player.facing);
  }

  drawEnemy(e) {
    const sheet = PA.SPRITES[e.type];
    if (!sheet) return;
    const animName = e.hitFlash > 0 ? "hurt" : "run";
    const alpha = e.hitFlash > 0 && Math.floor(e.hitFlash * 18) % 2 === 0 ? 0.45 : 1;
    if (e.boss) this.drawBossAura(e);
    this.drawShadow(e.x + e.w / 2, e.y + e.h - 2, e.boss ? 76 : 34, e.boss ? 0.38 : 0.26);
    this.drawSheetFrame(sheet, animName, e.anim, e.x + e.w / 2, e.y + e.h, e.vx >= 0 ? 1 : -1, alpha);
    if (e.maxHp > 1) this.drawEnemyHealth(e);
  }

  drawBossAura(e) {
    const ctx = this.ctx;
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    const pulse = 0.68 + Math.sin(performance.now() / 190) * 0.16;
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, 122);
    g.addColorStop(0, `rgba(198, 47, 51, ${0.22 * pulse})`);
    g.addColorStop(1, "rgba(198, 47, 51, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - 130, cy - 120, 260, 240);
    ctx.restore();
  }

  drawEnemyHealth(e) {
    const ctx = this.ctx;
    const width = e.boss ? 150 : 58;
    const x = e.x + e.w / 2 - width / 2;
    const y = e.y - (e.boss ? 18 : 10);
    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 18, .78)";
    ctx.fillRect(x, y, width, 8);
    ctx.fillStyle = e.boss ? "#c62f33" : "#e09b46";
    ctx.fillRect(x, y, width * Math.max(0, e.hp / e.maxHp), 8);
    ctx.strokeStyle = "#111820";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, 8);
    if (e.boss) {
      ctx.font = "bold 13px system-ui";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f1dfb2";
      ctx.fillText("GUARDIÃO DO BECO", e.x + e.w / 2, y - 8);
    }
    ctx.restore();
  }

  drawCollectibleFish(f) {
    const ctx = this.ctx;
    const animName = Math.floor(f.anim * 2) % 3 === 0 ? "shine" : "idle";
    const bob = Math.sin(performance.now() / 210 + f.x * 0.03) * 5;
    const y = f.y + bob;
    ctx.save();
    const g = ctx.createRadialGradient(f.x, y, 4, f.x, y, 48);
    g.addColorStop(0, "rgba(255, 224, 126, .42)");
    g.addColorStop(1, "rgba(255, 224, 126, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(f.x - 52, y - 48, 104, 96);
    ctx.restore();
    this.drawSheetCentered(PA.SPRITES.fish, animName, f.anim, f.x, y);
  }

  drawParticles(particles, cameraX = 0) {
    if (!particles) return;
    const ctx = this.ctx;
    for (const p of particles.items) {
      if (!this.isVisible(p.x, p.size * 2, cameraX, 120)) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
      ctx.fillStyle = p.kind === "heal" ? "#8bf0b5" : p.kind === "fish" ? "#ffe48a" : p.kind === "hit" ? "#ffb46b" : "#9b8a78";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawHitboxes(level, player) {
    const ctx = this.ctx;
    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(0,255,80,.85)";
    for (const s of [...level.solids, ...level.platforms]) ctx.strokeRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = "rgba(255,90,60,.9)";
    for (const e of level.enemies) if (e.alive) ctx.strokeRect(e.x, e.y, e.w, e.h);
    ctx.strokeStyle = "rgba(255,255,0,.9)";
    const r = player.rect();
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.restore();
  }

  drawHud(player) {
    const ctx = this.ctx;
    this.panel(24, 24, 294, 66);
    ctx.font = "bold 13px system-ui";
    ctx.fillStyle = "#a9bdc6";
    ctx.textAlign = "left";
    ctx.fillText("VIDA", 94, 42);
    ctx.fillStyle = "#263142";
    ctx.fillRect(92, 51, 180, 18);
    ctx.fillStyle = "#e8504d";
    ctx.fillRect(92, 51, 180 * Math.max(0, player.hp / 4), 18);

    ctx.fillStyle = "#e8504d";
    ctx.strokeStyle = "#101722";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(54, 38);
    ctx.bezierCurveTo(35, 18, 8, 43, 54, 76);
    ctx.bezierCurveTo(100, 43, 73, 18, 54, 38);
    ctx.fill(); ctx.stroke();

    this.panel(PA.CONFIG.WIDTH - 184, 24, 158, 66);
    ctx.font = "bold 13px system-ui";
    ctx.fillStyle = "#a9bdc6";
    ctx.textAlign = "left";
    ctx.fillText("PEIXES", PA.CONFIG.WIDTH - 130, 42);
    this.drawSheetCentered(PA.SPRITES.fish, "idle", performance.now() / 1000, PA.CONFIG.WIDTH - 130, 64, 1);
    ctx.font = "bold 32px monospace";
    ctx.fillStyle = "#eef3f2";
    ctx.fillText(String(player.fish), PA.CONFIG.WIDTH - 82, 75);
  }

  drawMissionHint(player, level) {
    const ctx = this.ctx;
    const bossAlive = level.enemies.some((enemy) => enemy.boss && enemy.alive);
    let text = "Atravesse a cidade esquecida: colete peixes, evite barreiras e salte sobre os ratos.";
    if (player.fish >= 4 && player.hp < 4) text = "A cada 4 peixes, Petisquinha recupera um pouco de força.";
    if (bossAlive && player.x > 7600) text = "O guardião do beco é perigoso. Ataque apenas pelo alto: salte sobre a cabeça dele.";
    if (!bossAlive && player.x > 7900) text = "A passagem está livre. Siga em frente: o primeiro passo rumo ao lar foi vencido.";

    this.panel(315, 636, 650, 48, 0.78);
    ctx.font = "bold 17px system-ui";
    ctx.textAlign = "center";
    ctx.fillStyle = "#eef3f2";
    ctx.fillText(text, 640, 666);
  }

  drawPhaseBanner(timeLeft) {
    const ctx = this.ctx;
    const alpha = Math.min(1, Math.max(0, timeLeft / 1.4));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.font = "bold 44px system-ui";
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#05070b";
    ctx.fillStyle = "#f1dfb2";
    ctx.strokeText("FASE 1 — A CIDADE ESQUECIDA", 640, 170);
    ctx.fillText("FASE 1 — A CIDADE ESQUECIDA", 640, 170);
    ctx.font = "22px system-ui";
    ctx.fillStyle = "#dbe9ed";
    ctx.fillText("A jornada de Petisquinha começa onde quase ninguém olha.", 640, 207);
    ctx.restore();
  }

  panel(x, y, w, h, alpha = 0.92) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = `rgba(14, 20, 31, ${alpha})`;
    ctx.strokeStyle = "#a9bdc6";
    ctx.lineWidth = 3;
    this.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 0.26;
    this.roundRect(x + 6, y + 6, w - 12, h - 12, 7);
    ctx.stroke();
    ctx.restore();
  }

  roundRect(x, y, w, h, r) {
    const ctx = this.ctx;
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
  }

  drawMenuBackground(focusX = 0.34) {
    const ctx = this.ctx;
    this.drawBackground();
    const bg = this.assets.images.bg;
    if (!bg) return;

    const cropH = bg.height;
    const cropW = Math.min(bg.width, Math.round(cropH * (PA.CONFIG.WIDTH / PA.CONFIG.HEIGHT)));
    const maxSx = Math.max(0, bg.width - cropW);
    const sx = Math.round(maxSx * PA.Utils.clamp(focusX, 0, 1));
    ctx.drawImage(bg, sx, 0, cropW, cropH, 0, 0, PA.CONFIG.WIDTH, PA.CONFIG.HEIGHT);
  }

  drawTitle() {
    const ctx = this.ctx;
    this.drawMenuBackground(0.34);

    ctx.fillStyle = "rgba(3,6,10,.58)";
    ctx.fillRect(0, 0, PA.CONFIG.WIDTH, PA.CONFIG.HEIGHT);
    this.drawScreenVignette();

    this.drawShadow(640, 433, 52, 0.36);
    this.drawSheetFrame(PA.SPRITES.cat, "idle", performance.now() / 1000, 640, 430, 1, 1);

    ctx.textAlign = "center";
    ctx.font = "bold 76px system-ui";
    ctx.lineWidth = 9;
    ctx.strokeStyle = "#05070b";
    ctx.fillStyle = "#f1dfb2";
    ctx.strokeText("PETISQUINHA", 640, 180);
    ctx.fillText("PETISQUINHA", 640, 180);
    ctx.font = "bold 44px system-ui";
    ctx.fillStyle = "#8bd1df";
    ctx.strokeText("ADVENTURE", 640, 235);
    ctx.fillText("ADVENTURE", 640, 235);

    ctx.font = "22px system-ui";
    ctx.fillStyle = "#d8e7ec";
    ctx.fillText("Uma pequena gata preta. Uma cidade esquecida. O primeiro passo até o lar.", 640, 286);

    this.panel(390, 520, 500, 76);
    ctx.font = "bold 25px system-ui";
    ctx.fillStyle = "#eef3f2";
    ctx.fillText("PRESSIONE ENTER OU ESPAÇO", 640, 566);
  }

  drawIntro(page, current, total) {
    const ctx = this.ctx;
    this.drawMenuBackground(0.46);
    ctx.fillStyle = "rgba(4, 7, 12, .70)";
    ctx.fillRect(0, 0, PA.CONFIG.WIDTH, PA.CONFIG.HEIGHT);
    this.drawScreenVignette();

    ctx.save();
    ctx.globalAlpha = 0.88;
    this.drawShadow(936, 543, 78, 0.42);
    this.drawSheetFrame(PA.SPRITES.cat, "idle", performance.now() / 1000, 936, 548, -1, 1);
    ctx.restore();

    this.panel(92, 86, 760, 496, 0.88);
    ctx.textAlign = "left";
    ctx.font = "bold 42px system-ui";
    ctx.fillStyle = "#f1dfb2";
    ctx.fillText(page.title, 132, 152);

    ctx.font = "23px system-ui";
    ctx.fillStyle = "#eef3f2";
    let y = 214;
    for (const paragraph of page.text) {
      y = this.wrapText(paragraph, 132, y, 665, 34) + 18;
    }

    ctx.font = "bold 19px system-ui";
    ctx.fillStyle = "#8bd1df";
    this.wrapText(page.footer, 132, 512, 650, 28);

    ctx.textAlign = "center";
    ctx.font = "bold 18px system-ui";
    ctx.fillStyle = "#d8e7ec";
    ctx.fillText(`${current}/${total}  •  ENTER OU ESPAÇO PARA CONTINUAR`, 640, 640);
  }

  wrapText(text, x, y, maxWidth, lineHeight) {
    const ctx = this.ctx;
    const words = text.split(" ");
    let line = "";
    let cursorY = y;

    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, cursorY);
        line = word;
        cursorY += lineHeight;
      } else {
        line = testLine;
      }
    }

    if (line) ctx.fillText(line, x, cursorY);
    return cursorY + lineHeight;
  }

  drawEnd(title, text) {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(3,6,10,.70)";
    ctx.fillRect(0, 0, PA.CONFIG.WIDTH, PA.CONFIG.HEIGHT);
    this.panel(330, 260, 620, 210);
    ctx.textAlign = "center";
    ctx.font = "bold 44px system-ui";
    ctx.fillStyle = "#f1dfb2";
    ctx.fillText(title, 640, 330);
    ctx.font = "24px system-ui";
    ctx.fillStyle = "#eef3f2";
    ctx.fillText(text, 640, 380);
    ctx.font = "19px system-ui";
    ctx.fillStyle = "#b9d0d8";
    ctx.fillText("Enter ou Espaço para reiniciar", 640, 425);
  }
};
