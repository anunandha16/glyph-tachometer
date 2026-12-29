/**
 * Level management, Level 1 tutorial instructions, and Level 2 desert wind hooks.
 */
window.G1452 = window.G1452 || {};

window.G1452.Levels = (function () {
  const { CONFIG, TachometerNetwork, Flywheels, CrystalBeam, Player } = window.G1452;
  const state = window.G1452.state;

  let windActive = false;
  let windForce = 0;
  let windTime = 0;

  const sandParticles = Array.from({ length: 55 }, (_, i) => ({
    x: (i * 73) % CONFIG.WIDTH,
    y: 110 + ((i * 47) % (CONFIG.HEIGHT - 160)),
    len: 14 + (i % 4) * 8,
    speed: 260 + (i % 5) * 60,
    alpha: 0.18 + (i % 3) * 0.12
  }));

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
      windTime = 0;
      CrystalBeam.setExternalTorque(0);
    } else {
      windActive = true;
      windTime = 0;
      windForce = 0.08;
    }
  }

  function update(dt) {
    if (state.screen !== CONFIG.STATES.PLAYING) return;

    if (state.currentLevel === 1) {
      CrystalBeam.setExternalTorque(0);
    } else {
      windTime += dt;
      // Changing direction and intensity of eroding desert wind
      windForce = Math.sin(windTime * 0.55) * 0.14 + Math.sin(windTime * 1.35) * 0.05;
      CrystalBeam.setExternalTorque(windForce);

      for (let i = 0; i < sandParticles.length; i++) {
        const p = sandParticles[i];
        const dir = windForce >= 0 ? 1 : -1;
        const mag = 0.35 + Math.abs(windForce) * 5;
        p.x += dir * p.speed * mag * dt;
        p.y += Math.sin(windTime * 3 + i) * 18 * dt;
        if (p.x > CONFIG.WIDTH + 30) p.x = -30;
        if (p.x < -30) p.x = CONFIG.WIDTH + 30;
      }
    }

    // Check failure conditions
    if (Flywheels.isRedlineFailed()) {
      state.screen = CONFIG.STATES.LOSE;
      state.outcomeReason = "Flywheel Redline Overload!";
      if (window.G1452.AudioSys) window.G1452.AudioSys.playLose();
      return;
    }
    if (CrystalBeam.isFailed()) {
      state.screen = CONFIG.STATES.LOSE;
      state.outcomeReason = "Crystal Payload Shattered!";
      if (window.G1452.AudioSys) window.G1452.AudioSys.playLose();
      return;
    }

    // Check win condition: 100% stability with all network nodes active
    const allNodesActive = TachometerNetwork.getActiveNodeCount() === TachometerNetwork.getTotalNodeCount();
    if (allNodesActive && CrystalBeam.getStabilityProgress() >= 1) {
      state.screen = CONFIG.STATES.WIN;
      if (window.G1452.AudioSys) window.G1452.AudioSys.playWin();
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

  function renderWindEffects(ctx) {
    if (!windActive) return;

    ctx.save();
    // Subtle desert dust haze proportional to wind intensity
    const hazeAlpha = Math.min(0.14, Math.abs(windForce) * 0.65);
    ctx.fillStyle = `rgba(217, 119, 6, ${hazeAlpha})`;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Blowing sand streaks
    for (let i = 0; i < sandParticles.length; i++) {
      const p = sandParticles[i];
      ctx.strokeStyle = `rgba(253, 210, 150, ${p.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + (windForce >= 0 ? p.len : -p.len), p.y + 2);
      ctx.stroke();
    }

    // Wind indicator badge
    const bx = CONFIG.WIDTH - 220;
    const by = 104;
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
    ctx.lineWidth = 1;
    ctx.fillRect(bx, by, 204, 34);
    ctx.strokeRect(bx, by, 204, 34);

    const dirLabel = windForce >= 0 ? "EAST >>>" : "<<< WEST";
    const pct = Math.min(100, Math.round((Math.abs(windForce) / 0.19) * 100));
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.textAlign = "left";
    ctx.fillText(`WIND: ${dirLabel} ${pct}%`, bx + 12, by + 21);
    ctx.restore();
  }

  function render(ctx) {
    renderWindEffects(ctx);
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
