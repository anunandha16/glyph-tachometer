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
    state.outcomeReason = "";
    TachometerNetwork.loadLevel(levelNum);
    Flywheels.reset();
    CrystalBeam.reset(levelNum);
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
    if (state.screen !== CONFIG.STATES.PLAYING) return;

    if (state.currentLevel === 1) {
      CrystalBeam.setExternalTorque(0);
    }

    // Check failure conditions
    if (Flywheels.isRedlineFailed()) {
      state.screen = CONFIG.STATES.LOSE;
      state.outcomeReason = "Flywheel Redline Overload!";
      return;
    }
    if (CrystalBeam.isFailed()) {
      state.screen = CONFIG.STATES.LOSE;
      state.outcomeReason = "Crystal Payload Shattered!";
      return;
    }

    // Check win condition: 100% stability with all network nodes active
    const allNodesActive = TachometerNetwork.getActiveNodeCount() === TachometerNetwork.getTotalNodeCount();
    if (allNodesActive && CrystalBeam.getStabilityProgress() >= 1) {
      state.screen = CONFIG.STATES.WIN;
      state.outcomeReason =
        state.currentLevel === 1
          ? "Level 1 Complete! Monolith Court Stabilized."
          : "Level 2 Complete! Desert Winds Overcome.";
    }
  }

  function renderTutorialOverlay(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(11, 14, 20, 0.78)";
    ctx.strokeStyle = state.currentLevel === 1 ? "rgba(56, 189, 248, 0.45)" : "rgba(245, 158, 11, 0.55)";
    ctx.lineWidth = 1;
    ctx.fillRect(CONFIG.WIDTH - 430, 16, 414, 78);
    ctx.strokeRect(CONFIG.WIDTH - 430, 16, 414, 78);

    ctx.textAlign = "left";
    if (state.currentLevel === 1) {
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 13px 'Segoe UI', sans-serif";
      ctx.fillText("LEVEL 1: INTRODUCTORY MONOLITH COURT (NO WIND)", CONFIG.WIDTH - 416, 36);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "12px 'Segoe UI', sans-serif";
      ctx.fillText("Move: A/D or Arrows | Jump: Space/W | Click or [E] to toggle nodes", CONFIG.WIDTH - 416, 56);
      ctx.fillText("Adjust RPM: +/- buttons or Q/Z | Keep crystal centered, avoid Redline!", CONFIG.WIDTH - 416, 76);
    } else {
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 13px 'Segoe UI', sans-serif";
      ctx.fillText("LEVEL 2: ADVANCED MONOLITH COURT (3-NODE + WIND)", CONFIG.WIDTH - 416, 36);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "12px 'Segoe UI', sans-serif";
      ctx.fillText("Activate all 3 nodes (West, Crown Conduit, East) & balance crystal.", CONFIG.WIDTH - 416, 56);
      ctx.fillText("Narrower safe zone! Counteract desert wind gusts with flywheel RPM.", CONFIG.WIDTH - 416, 76);
    }
    ctx.restore();
  }

  function render(ctx) {
    renderTutorialOverlay(ctx);

    // Stability progress bar
    const prog = CrystalBeam.getStabilityProgress();
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.fillRect(CONFIG.WIDTH * 0.5 - 110, 148, 220, 14);
    ctx.fillStyle = prog >= 1 ? "#22c55e" : "#38bdf8";
    ctx.fillRect(CONFIG.WIDTH * 0.5 - 108, 150, 216 * prog, 10);
    ctx.strokeStyle = "#475569";
    ctx.strokeRect(CONFIG.WIDTH * 0.5 - 110, 148, 220, 14);

    ctx.fillStyle = "#e6edf3";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`STABILITY: ${Math.round(prog * 100)}%`, CONFIG.WIDTH * 0.5, 176);
    ctx.restore();
  }

  return {
    loadLevel,
    update,
    render,
    isWindActive: () => windActive,
    getWindForce: () => windForce
  };
})();
