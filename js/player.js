/**
 * Playable Desert Explorer character: rendering, proportions, and idle/walk animations.
 */
window.G1452 = window.G1452 || {};

window.G1452.Player = (function () {
  const { CONFIG, Input } = window.G1452;

  const player = {
    x: CONFIG.WIDTH * 0.5,
    y: 542, // Standing on the raised central dais / court floor
    vx: 0,
    vy: 0,
    width: 36,
    height: 68,
    speed: 240,
    facing: 1, // 1 = right, -1 = left
    isMoving: false,
    animTime: 0
  };

  function reset() {
    player.x = CONFIG.WIDTH * 0.5;
    player.y = 542;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.isMoving = false;
    player.animTime = 0;
  }

  function update(dt) {
    let moveDir = 0;
    if (Input.isKeyDown("KeyA") || Input.isKeyDown("ArrowLeft")) moveDir -= 1;
    if (Input.isKeyDown("KeyD") || Input.isKeyDown("ArrowRight")) moveDir += 1;

    player.vx = moveDir * player.speed;
    player.isMoving = moveDir !== 0;

    if (moveDir !== 0) {
      player.facing = moveDir;
    }

    player.x += player.vx * dt;

    // Keep character within the single-screen court bounds
    const margin = 40;
    if (player.x < margin) player.x = margin;
    if (player.x > CONFIG.WIDTH - margin) player.x = CONFIG.WIDTH - margin;

    player.animTime += dt;
  }

  function getBounds() {
    return {
      x: player.x - player.width / 2,
      y: player.y - player.height,
      width: player.width,
      height: player.height
    };
  }

  function render(ctx) {
    const t = player.animTime;
    const idleBob = player.isMoving ? 0 : Math.sin(t * 3.2) * 2.2;
    const walkCycle = player.isMoving ? Math.sin(t * 12) : 0;
    const walkLift = player.isMoving ? Math.abs(Math.cos(t * 12)) * 3.5 : 0;

    const px = player.x;
    const py = player.y - walkLift + idleBob;

    ctx.save();

    // Ground shadow for clear contrast against sandstone
    ctx.fillStyle = "rgba(10, 8, 12, 0.45)";
    ctx.beginPath();
    ctx.ellipse(px, player.y + 3, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(px, py);
    ctx.scale(player.facing, 1);

    // Flowing desert scarf / cape behind character
    const scarfWave = Math.sin(t * (player.isMoving ? 14 : 4)) * (player.isMoving ? 7 : 3);
    ctx.fillStyle = "#1e3a5f";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -48);
    ctx.quadraticCurveTo(-24 - (player.isMoving ? 8 : 0), -40 + scarfWave, -28 - (player.isMoving ? 10 : 0), -22 + scarfWave);
    ctx.lineTo(-10, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Back leg
    const backLegAngle = walkCycle * 0.45;
    ctx.save();
    ctx.translate(-4, -22);
    ctx.rotate(-backLegAngle);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-4, 0, 8, 22);
    ctx.fillStyle = "#78350f"; // Boot
    ctx.fillRect(-4, 16, 11, 6);
    ctx.restore();

    // Front leg
    ctx.save();
    ctx.translate(4, -22);
    ctx.rotate(backLegAngle);
    ctx.fillStyle = "#334155";
    ctx.fillRect(-4, 0, 8, 22);
    ctx.fillStyle = "#92400e"; // Boot
    ctx.fillRect(-4, 16, 12, 6);
    ctx.restore();

    // Torso / Desert Mechanist Tunic
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-12, -48, 24, 28, 5);
    ctx.fill();
    ctx.stroke();

    // Brass utility belt & glyph buckle
    ctx.fillStyle = "#b45309";
    ctx.fillRect(-12, -27, 24, 5);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-3, -28, 6, 7);

    // Head & Hood
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(0, -57, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Glowing Cyan Goggles
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.roundRect(2, -61, 9, 6, 2);
    ctx.fill();

    // Front Arm
    const armAngle = -walkCycle * 0.4;
    ctx.save();
    ctx.translate(2, -44);
    ctx.rotate(armAngle);
    ctx.fillStyle = "#334155";
    ctx.fillRect(-3, 0, 6, 18);
    ctx.fillStyle = "#d97706"; // Brass glove
    ctx.fillRect(-3, 15, 7, 5);
    ctx.restore();

    ctx.restore();
  }

  return {
    data: player,
    reset,
    update,
    render,
    getBounds
  };
})();
