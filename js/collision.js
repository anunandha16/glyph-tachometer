/**
 * Solid platforms, AABB collision resolution, and mechanical interaction zones.
 */
window.G1452 = window.G1452 || {};

window.G1452.Collision = (function () {
  const { CONFIG } = window.G1452;

  // Solid platforms and environmental blocks
  const solids = [
    // Main court floor
    { id: "court_floor", x: 0, y: 560, width: CONFIG.WIDTH, height: 160, type: "floor" },
    // Central raised dais
    { id: "central_dais", x: 430, y: 542, width: 420, height: 24, type: "dais" },
    // Left sandstone step & ruin ledge
    { id: "left_ledge", x: 220, y: 465, width: 130, height: 18, type: "ledge" },
    // Right sandstone step & ruin ledge
    { id: "right_ledge", x: CONFIG.WIDTH - 350, y: 465, width: 130, height: 18, type: "ledge" },
    // Left obelisk plinth (solid obstacle)
    { id: "left_plinth", x: 80, y: 538, width: 100, height: 22, type: "plinth" },
    // Right obelisk plinth (solid obstacle)
    { id: "right_plinth", x: CONFIG.WIDTH - 180, y: 538, width: 100, height: 22, type: "plinth" }
  ];

  // Interaction zones near mechanical stations
  const interactionZones = [
    { id: "left_flywheel", label: "Left Flywheel", x: 245, y: 395, width: 80, height: 70, active: false },
    { id: "center_tachometer", label: "Tachometer Dais", x: 590, y: 462, width: 100, height: 80, active: false },
    { id: "right_flywheel", label: "Right Flywheel", x: CONFIG.WIDTH - 325, y: 395, width: 80, height: 70, active: false }
  ];

  function aabbOverlap(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  function resolvePlayerX(player) {
    const bounds = {
      x: player.x - player.width / 2,
      y: player.y - player.height,
      width: player.width,
      height: player.height
    };

    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (s.type === "floor") continue; // Floor is handled on Y axis
      if (aabbOverlap(bounds, s)) {
        // Allow stepping onto low ledges/dais if feet are near the top
        const overlapBottom = bounds.y + bounds.height - s.y;
        if (overlapBottom <= 10) continue;

        if (player.vx > 0) {
          player.x = s.x - player.width / 2;
          player.vx = 0;
          player.targetX = null;
        } else if (player.vx < 0) {
          player.x = s.x + s.width + player.width / 2;
          player.vx = 0;
          player.targetX = null;
        }
        bounds.x = player.x - player.width / 2;
      }
    }
  }

  function resolvePlayerY(player) {
    player.isGrounded = false;
    const bounds = {
      x: player.x - player.width / 2,
      y: player.y - player.height,
      width: player.width,
      height: player.height
    };

    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (aabbOverlap(bounds, s)) {
        if (player.vy >= 0) {
          // Landing on top of solid
          player.y = s.y;
          player.vy = 0;
          player.isGrounded = true;
        } else if (player.vy < 0) {
          // Hitting underside of solid
          player.y = s.y + s.height + player.height;
          player.vy = 0;
        }
        bounds.y = player.y - player.height;
      }
    }
  }

  function updateZones(player) {
    const bounds = {
      x: player.x - player.width / 2,
      y: player.y - player.height,
      width: player.width,
      height: player.height
    };

    for (let i = 0; i < interactionZones.length; i++) {
      const z = interactionZones[i];
      z.active = aabbOverlap(bounds, z);
    }
  }

  function getActiveZone() {
    return interactionZones.find((z) => z.active) || null;
  }

  function render(ctx) {
    // Render elevated sandstone ledges
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (s.type !== "ledge") continue;

      ctx.fillStyle = "#9c6b43";
      ctx.fillRect(s.x, s.y, s.width, s.height);
      ctx.fillStyle = "#cfa06e";
      ctx.fillRect(s.x, s.y, s.width, 5);
      ctx.strokeStyle = "#4a2e1b";
      ctx.lineWidth = 2;
      ctx.strokeRect(s.x, s.y, s.width, s.height);
    }

    // Render subtle interaction zone indicators
    for (let i = 0; i < interactionZones.length; i++) {
      const z = interactionZones[i];
      ctx.save();
      ctx.strokeStyle = z.active ? "rgba(56, 189, 248, 0.85)" : "rgba(245, 158, 11, 0.28)";
      ctx.lineWidth = z.active ? 2 : 1;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(z.x, z.y, z.width, z.height);

      if (z.active) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
        ctx.fillRect(z.x, z.y, z.width, z.height);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 12px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`[E] ${z.label}`, z.x + z.width / 2, z.y - 8);
      }
      ctx.restore();
    }
  }

  return {
    solids,
    interactionZones,
    resolvePlayerX,
    resolvePlayerY,
    updateZones,
    getActiveZone,
    render
  };
})();
