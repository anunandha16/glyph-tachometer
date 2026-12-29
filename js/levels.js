/**
 * Level management, Level 1 tutorial instructions, and Level 2 desert wind hooks.
 */
window.G1452 = window.G1452 || {};

window.G1452.Levels = (function () {
  const { CONFIG, TachometerNetwork, Flywheels, CrystalBeam, Player } = window.G1452;
  const state = window.G1452.state;

  let windActive = false;
  let windForce = 0;

  function loadLevel(levelNum) {
    state.currentLevel = levelNum;
    TachometerNetwork.loadLevel(levelNum);
    Flywheels.reset();
    CrystalBeam.reset();
    Player.reset();

    if (levelNum === 1) {
      windActive = false;
      windForce = 0;
      CrystalBeam.setExternalTorque(0);
    } else {
      windActive = true;
    }
  }

  function update(dt) {
    if (state.currentLevel === 1) {
      CrystalBeam.setExternalTorque(0);
    }
  }

  function renderTutorialOverlay(ctx) {
    if (state.currentLevel !== 1) return;

    ctx.save();
    ctx.fillStyle = "rgba(11, 14, 20, 0.78)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1;
    ctx.fillRect(CONFIG.WIDTH - 430, 16, 414, 78);
    ctx.strokeRect(CONFIG.WIDTH - 430, 16, 414, 78);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px 'Segoe UI', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("LEVEL 1: INTRODUCTORY MONOLITH COURT (NO WIND)", CONFIG.WIDTH - 416, 36);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "12px 'Segoe UI', sans-serif";
    ctx.fillText("Move: A/D or Arrows | Jump: Space/W | Click or [E] to toggle nodes", CONFIG.WIDTH - 416, 56);
    ctx.fillText("Adjust RPM: +/- buttons or Q/Z | Keep crystal centered, avoid Redline!", CONFIG.WIDTH - 416, 76);
    ctx.restore();
  }

  function render(ctx) {
    renderTutorialOverlay(ctx);
  }

  return {
    loadLevel,
    update,
    render,
    isWindActive: () => windActive,
    getWindForce: () => windForce
  };
})();
