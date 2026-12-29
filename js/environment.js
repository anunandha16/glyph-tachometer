/**
 * Ancient Sandstone Monolith Court environment renderer and ambient particles.
 */
window.G1452 = window.G1452 || {};

window.G1452.Environment = (function () {
  const { CONFIG } = window.G1452;
  const W = CONFIG.WIDTH;
  const H = CONFIG.HEIGHT;
  let cachedBackdrop = null;

  // Ambient drifting desert dust motes
  const dustMotes = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 97) % W,
    y: 120 + ((i * 53) % (H - 180)),
    radius: 1 + (i % 3) * 0.7,
    speedX: 12 + (i % 5) * 6,
    speedY: -3 + (i % 4) * 2,
    alpha: 0.15 + (i % 4) * 0.08
  }));

  function update(dt) {
    for (let i = 0; i < dustMotes.length; i++) {
      const mote = dustMotes[i];
      mote.x += mote.speedX * dt;
      mote.y += mote.speedY * dt;
      if (mote.x > W + 10) mote.x = -10;
      if (mote.y < 80) mote.y = H - 80;
      if (mote.y > H - 60) mote.y = 90;
    }
  }

  function drawSky(ctx) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.72);
    skyGrad.addColorStop(0, "#121324");
    skyGrad.addColorStop(0.45, "#2b2238");
    skyGrad.addColorStop(0.78, "#6e4234");
    skyGrad.addColorStop(1, "#b87344");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Faint desert stars in upper sky
    ctx.fillStyle = "rgba(255, 240, 215, 0.45)";
    const stars = [
      [140, 55], [290, 90], [420, 40], [560, 75], [740, 48],
      [890, 88], [1030, 52], [1160, 95], [210, 130], [960, 125]
    ];
    for (const [sx, sy] of stars) {
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Mysterious desert sun/moon halo
    const sunX = W * 0.5;
    const sunY = 175;
    const halo = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 150);
    halo.addColorStop(0, "rgba(255, 214, 145, 0.55)");
    halo.addColorStop(0.4, "rgba(245, 158, 11, 0.18)");
    halo.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDunes(ctx) {
    // Far dune ridge
    ctx.fillStyle = "#4d2f2b";
    ctx.beginPath();
    ctx.moveTo(0, 440);
    ctx.quadraticCurveTo(220, 380, 480, 425);
    ctx.quadraticCurveTo(760, 465, 1020, 395);
    ctx.quadraticCurveTo(1160, 370, W, 415);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Mid dune ridge
    ctx.fillStyle = "#693e30";
    ctx.beginPath();
    ctx.moveTo(0, 490);
    ctx.quadraticCurveTo(310, 445, 620, 485);
    ctx.quadraticCurveTo(940, 520, W, 460);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
  }

  function drawObelisk(ctx, x, baseY, width, height, glyphColor) {
    const topW = width * 0.58;
    const tipH = width * 0.7;

    // Main tapered shaft
    const shaftGrad = ctx.createLinearGradient(x - width / 2, baseY - height, x + width / 2, baseY);
    shaftGrad.addColorStop(0, "#c28e5c");
    shaftGrad.addColorStop(0.55, "#9c6b43");
    shaftGrad.addColorStop(1, "#6b442a");

    ctx.fillStyle = shaftGrad;
    ctx.beginPath();
    ctx.moveTo(x - width / 2, baseY);
    ctx.lineTo(x - topW / 2, baseY - height + tipH);
    ctx.lineTo(x, baseY - height);
    ctx.lineTo(x + topW / 2, baseY - height + tipH);
    ctx.lineTo(x + width / 2, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#4a2e1b";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Carved glowing glyph band
    ctx.strokeStyle = glyphColor;
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const gy = baseY - height * 0.25 - i * 34;
      ctx.beginPath();
      ctx.moveTo(x - 10, gy);
      ctx.lineTo(x + 10, gy);
      ctx.moveTo(x, gy - 8);
      ctx.lineTo(x, gy + 8);
      ctx.stroke();
    }

    // Stepped sandstone plinth
    ctx.fillStyle = "#8a5a36";
    ctx.fillRect(x - width * 0.75, baseY, width * 1.5, 22);
    ctx.strokeRect(x - width * 0.75, baseY, width * 1.5, 22);
  }

  function drawBrokenColumn(ctx, x, baseY, width, height) {
    ctx.fillStyle = "#8f5e39";
    ctx.strokeStyle = "#4a2e1b";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x - width / 2, baseY);
    ctx.lineTo(x - width / 2, baseY - height);
    ctx.lineTo(x - width * 0.15, baseY - height + 14);
    ctx.lineTo(x + width * 0.2, baseY - height - 6);
    ctx.lineTo(x + width / 2, baseY - height + 10);
    ctx.lineTo(x + width / 2, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Horizontal stone seams
    ctx.beginPath();
    ctx.moveTo(x - width / 2, baseY - height * 0.45);
    ctx.lineTo(x + width / 2, baseY - height * 0.45);
    ctx.stroke();
  }

  function drawMonolithCourt(ctx) {
    const floorY = 560;

    // Court foundation
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
    floorGrad.addColorStop(0, "#a87349");
    floorGrad.addColorStop(0.35, "#7d5132");
    floorGrad.addColorStop(1, "#462b1a");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, W, H - floorY);

    // Top rim of the sandstone court
    ctx.fillStyle = "#cfa06e";
    ctx.fillRect(0, floorY, W, 10);

    // Stone slab seams
    ctx.strokeStyle = "rgba(58, 34, 20, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 80; x < W; x += 120) {
      ctx.moveTo(x, floorY + 10);
      ctx.lineTo(x, H);
    }
    ctx.moveTo(0, floorY + 65);
    ctx.lineTo(W, floorY + 65);
    ctx.stroke();

    // Central raised dais for future mechanisms
    const daisW = 420;
    const daisX = (W - daisW) / 2;
    ctx.fillStyle = "#91603b";
    ctx.fillRect(daisX, floorY - 18, daisW, 24);
    ctx.strokeStyle = "#4a2e1b";
    ctx.strokeRect(daisX, floorY - 18, daisW, 24);
  }

  function drawDustMotes(ctx) {
    for (let i = 0; i < dustMotes.length; i++) {
      const m = dustMotes[i];
      ctx.fillStyle = `rgba(253, 224, 171, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function ensureBackdrop() {
    if (cachedBackdrop) return cachedBackdrop;
    cachedBackdrop = document.createElement("canvas");
    cachedBackdrop.width = W;
    cachedBackdrop.height = H;
    const bctx = cachedBackdrop.getContext("2d");

    drawSky(bctx);
    drawDunes(bctx);
    drawObelisk(bctx, 130, 538, 66, 290, "rgba(56, 189, 248, 0.7)");
    drawObelisk(bctx, W - 130, 538, 66, 290, "rgba(245, 158, 11, 0.75)");
    drawBrokenColumn(bctx, 275, 560, 48, 145);
    drawBrokenColumn(bctx, W - 275, 560, 48, 115);
    drawMonolithCourt(bctx);
    return cachedBackdrop;
  }

  function render(ctx) {
    ctx.drawImage(ensureBackdrop(), 0, 0);
    drawDustMotes(ctx);
  }

  return {
    update,
    render
  };
})();
