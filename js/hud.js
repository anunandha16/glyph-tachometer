/**
 * Real-time HUD displaying level, tachometer/shaft speeds, redline warnings,
 * crystal stability, beam balance, wind conditions, objectives, and controls.
 */
window.G1452 = window.G1452 || {};

window.G1452.HUD = (function () {
  const { CONFIG, TachometerNetwork, Flywheels, CrystalBeam, Levels } = window.G1452;
  const state = window.G1452.state;

  function renderTopLeftPanel(ctx) {
    const nodes = TachometerNetwork.getNodes();
    const activeCount = TachometerNetwork.getActiveNodeCount();
    const totalCount = TachometerNetwork.getTotalNodeCount();
    const avgRpm = TachometerNetwork.getAverageRpm();

    ctx.save();
    ctx.fillStyle = "rgba(11, 14, 20, 0.84)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(16, 16, 336, 122, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = CONFIG.COLORS.ACCENT_AMBER;
    ctx.font = "bold 14px 'Segoe UI', sans-serif";
    ctx.fillText(`LEVEL ${state.currentLevel}  —  ${CONFIG.TITLE}`, 28, 36);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "12px 'Segoe UI', sans-serif";
    ctx.fillText(`Objective: Activate ${activeCount}/${totalCount} nodes & stabilize crystal`, 28, 56);

    // Shaft speeds
    const shaftText = nodes.map((n) => `${n.label.split(" ")[0]}: ${n.rpm}`).join(" | ");
    ctx.fillStyle = "#38bdf8";
    ctx.font = "12px Consolas, monospace";
    ctx.fillText(`Shafts (RPM): ${shaftText}`, 28, 76);
    ctx.fillText(`Avg Network: ${avgRpm} RPM  |  FPS: ${state.fps}`, 28, 94);

    // Crystal integrity & balance status
    const integrity = Math.round(CrystalBeam.getIntegrity());
    const inSafe = CrystalBeam.isCrystalInSafeZone();
    ctx.fillStyle = inSafe ? CONFIG.COLORS.SUCCESS : CONFIG.COLORS.DANGER;
    ctx.fillText(
      `Crystal: ${integrity}% (${inSafe ? "BALANCED" : "UNSTABLE"})`,
      28,
      114
    );

    // Redline warning
    const stress = Flywheels.getRedlineStress();
    if (stress > 0) {
      ctx.fillStyle = CONFIG.COLORS.DANGER;
      ctx.font = "bold 12px Consolas, monospace";
      ctx.fillText(`REDLINE OVERLOAD: ${Math.round(stress * 100)}%`, 28, 130);
    }

    ctx.restore();
  }

  function renderBottomControlsBar(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(11, 14, 20, 0.75)";
    ctx.fillRect(0, CONFIG.HEIGHT - 28, CONFIG.WIDTH, 28);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px Consolas, monospace";
    ctx.textAlign = "center";
    const windText = Levels.isWindActive() ? "Wind: ACTIVE" : "Wind: CALM";
    ctx.fillText(
      `[A/D or Arrows] Move   [Space/W] Jump   [E or Click] Toggle Node   [Q/Z or +/-] Adjust RPM   [P] Pause   [R] Restart   |   ${windText}`,
      CONFIG.WIDTH / 2,
      CONFIG.HEIGHT - 10
    );
    ctx.restore();
  }

  function render(ctx) {
    renderTopLeftPanel(ctx);
    renderBottomControlsBar(ctx);
  }

  return {
    render
  };
})();
