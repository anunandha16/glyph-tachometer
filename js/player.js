/**
 * Playable Desert Explorer character: movement, jumping, gravity, ground detection, and rendering.
 */
window.G1452 = window.G1452 || {};

window.G1452.Player = (function () {
  const { CONFIG, Input } = window.G1452;
  const P = CONFIG.PHYSICS;

  const player = {
    x: CONFIG.WIDTH * 0.5,
    y: P.DAIS_Y,
    vx: 0,
    vy: 0,
    width: 36,
    height: 68,
    facing: 1, // 1 = right, -1 = left
    isMoving: false,
    isGrounded: true,
    targetX: null,
    animTime: 0
  };

  function getGroundYAt(x) {
    if (x >= P.DAIS_LEFT && x <= P.DAIS_RIGHT) {
      return P.DAIS_Y;
    }
    return P.COURT_FLOOR_Y;
  }

  function reset() {
    player.x = CONFIG.WIDTH * 0.5;
    player.y = P.DAIS_Y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.isMoving = false;
    player.isGrounded = true;
    player.targetX = null;
    player.animTime = 0;
  }

  function update(dt) {
    // 1. Keyboard horizontal input
    let moveDir = 0;
    if (Input.isKeyDown("KeyA") || Input.isKeyDown("ArrowLeft")) moveDir -= 1;
    if (Input.isKeyDown("KeyD") || Input.isKeyDown("ArrowRight")) moveDir += 1;

    if (moveDir !== 0) {
      player.targetX = null; // Keyboard overrides mouse click-to-move
    } else if (Input.mouse.justPressed) {
      // Click on court to move toward that X position
      player.targetX = Math.max(P.BOUND_MARGIN, Math.min(CONFIG.WIDTH - P.BOUND_MARGIN, Input.mouse.x));
    }

    // Resolve click-to-move direction if active
    if (moveDir === 0 && player.targetX !== null) {
      const diff = player.targetX - player.x;
      if (Math.abs(diff) <= 8) {
        player.targetX = null;
      } else {
        moveDir = diff > 0 ? 1 : -1;
      }
    }

    // 2. Smooth horizontal acceleration & friction
    if (moveDir !== 0) {
      player.vx += moveDir * P.ACCEL * dt;
      if (player.vx > P.MOVE_SPEED) player.vx = P.MOVE_SPEED;
      if (player.vx < -P.MOVE_SPEED) player.vx = -P.MOVE_SPEED;
      player.facing = moveDir;
    } else {
      const decel = P.FRICTION * dt;
      if (Math.abs(player.vx) <= decel) {
        player.vx = 0;
      } else {
        player.vx -= Math.sign(player.vx) * decel;
      }
    }

    player.isMoving = Math.abs(player.vx) > 10;

    // 3. Jump input (Space, W, or ArrowUp)
    const jumpPressed =
      Input.wasKeyPressed("Space") ||
      Input.wasKeyPressed("KeyW") ||
      Input.wasKeyPressed("ArrowUp");

    if (jumpPressed && player.isGrounded) {
      player.vy = P.JUMP_VELOCITY;
      player.isGrounded = false;
    }

    // 4. Apply gravity
    player.vy += P.GRAVITY * dt;

    // 5. Integrate position & clamp horizontal boundaries
    player.x += player.vx * dt;
    if (player.x < P.BOUND_MARGIN) {
      player.x = P.BOUND_MARGIN;
      player.vx = 0;
      player.targetX = null;
    } else if (player.x > CONFIG.WIDTH - P.BOUND_MARGIN) {
      player.x = CONFIG.WIDTH - P.BOUND_MARGIN;
      player.vx = 0;
      player.targetX = null;
    }

    const prevY = player.y;
    player.y += player.vy * dt;

    // 6. Ground detection (dais + court floor)
    const groundY = getGroundYAt(player.x);
    if (player.y >= groundY && (prevY <= groundY + 12 || player.vy >= 0)) {
      player.y = groundY;
      player.vy = 0;
      player.isGrounded = true;
    } else if (player.y < groundY) {
      player.isGrounded = false;
    }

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
    const idleBob = !player.isMoving && player.isGrounded ? Math.sin(t * 3.2) * 2.2 : 0;
    const walkCycle = player.isMoving && player.isGrounded ? Math.sin(t * 13) : 0;
    const walkLift = player.isMoving && player.isGrounded ? Math.abs(Math.cos(t * 13)) * 3.5 : 0;

    const px = player.x;
    const py = player.y - walkLift + idleBob;
    const groundY = getGroundYAt(px);
    const heightAboveGround = Math.max(0, groundY - player.y);
    const shadowScale = Math.max(0.45, 1 - heightAboveGround / 220);

    ctx.save();

    // Ground shadow scales down as player jumps higher
    ctx.fillStyle = `rgba(10, 8, 12, ${0.45 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(px, groundY + 3, 20 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Optional click-to-move target marker
    if (player.targetX !== null) {
      const targetGroundY = getGroundYAt(player.targetX);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(player.targetX, targetGroundY + 2, 7, 0, Math.PI * 2);
      ctx.stroke();
    }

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
    const backLegAngle = player.isGrounded ? walkCycle * 0.45 : -0.25;
    ctx.save();
    ctx.translate(-4, -22);
    ctx.rotate(-backLegAngle);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-4, 0, 8, 22);
    ctx.fillStyle = "#78350f";
    ctx.fillRect(-4, 16, 11, 6);
    ctx.restore();

    // Front leg
    const frontLegAngle = player.isGrounded ? walkCycle * 0.45 : 0.35;
    ctx.save();
    ctx.translate(4, -22);
    ctx.rotate(frontLegAngle);
    ctx.fillStyle = "#334155";
    ctx.fillRect(-4, 0, 8, 22);
    ctx.fillStyle = "#92400e";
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
    const armAngle = player.isGrounded ? -walkCycle * 0.4 : -0.6;
    ctx.save();
    ctx.translate(2, -44);
    ctx.rotate(armAngle);
    ctx.fillStyle = "#334155";
    ctx.fillRect(-3, 0, 6, 18);
    ctx.fillStyle = "#d97706";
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
