/**
 * Game States and Screen Management: Main Menu, Instructions, Pause, Win, and Lose screens.
 */
window.G1452 = window.G1452 || {};

window.G1452.Screens = (function () {
  const { CONFIG, Input, Levels } = window.G1452;
  const state = window.G1452.state;
  const { STATES } = CONFIG;

  function drawButton(ctx, x, y, w, h, label, primary = false) {
    const hovered =
      Input.mouse.x >= x &&
      Input.mouse.x <= x + w &&
      Input.mouse.y >= y &&
      Input.mouse.y <= y + h;

    ctx.save();
    ctx.fillStyle = hovered
      ? primary ? "#f59e0b" : "#334155"
      : primary ? "#d97706" : "#1e293b";
    ctx.strokeStyle = hovered ? "#fde68a" : "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hovered && primary ? "#0f172a" : "#f8fafc";
    ctx.font = "bold 16px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x + w / 2, y + h / 2 + 6);
    ctx.restore();

    return hovered && Input.mouse.justPressed;
  }

  function updateAndRenderMenu(ctx) {
    const cx = CONFIG.WIDTH / 2;
    ctx.save();
    ctx.fillStyle = "rgba(9, 12, 16, 0.82)";
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.COLORS.ACCENT_AMBER;
    ctx.font = "bold 48px 'Segoe UI', sans-serif";
    ctx.fillText(CONFIG.TITLE, cx, 180);

    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.font = "18px 'Segoe UI', sans-serif";
    ctx.fillText("Ancient Sandstone Monolith Court — Mechanical Balancing Adventure", cx, 220);

    if (drawButton(ctx, cx - 130, 290, 260, 48, "PLAY LEVEL 1", true)) {
      Levels.loadLevel(1);
      state.screen = STATES.PLAYING;
    }
    if (drawButton(ctx, cx - 130, 355, 260, 48, "PLAY LEVEL 2")) {
      Levels.loadLevel(2);
      state.screen = STATES.PLAYING;
    }
    if (drawButton(ctx, cx - 130, 420, 260, 48, "INSTRUCTIONS")) {
      state.screen = STATES.INSTRUCTIONS;
    }
    ctx.restore();
  }

  function updateAndRenderInstructions(ctx) {
    const cx = CONFIG.WIDTH / 2;
    ctx.save();
    ctx.fillStyle = "rgba(9, 12, 16, 0.9)";
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.font = "bold 36px 'Segoe UI', sans-serif";
    ctx.fillText("INSTRUCTIONS", cx, 110);

    const lines = [
      "OBJECTIVE: Activate all obelisk nodes and stabilize the fragile crystal to 100%.",
      "MOVEMENT: Use A / D or Left / Right Arrows (or click the court) to move; Space / W to jump.",
      "NODES: Click any obelisk node or press [E] inside its zone to toggle it ON/OFF.",
      "SHAFT SPEED: Click [-] / [+] below a node or press [Q] / [Z] to adjust RPM (0–120).",
      "REDLINE: Keep flywheel speeds below 100 RPM or the system will overload!",
      "CRYSTAL BEAM: Balance Left & Right flywheel speeds to keep the crystal in the green safe zone.",
      "LEVEL 2: Features a 3-node network, narrower safe zone, and eroding desert winds."
    ];

    ctx.textAlign = "left";
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "16px 'Segoe UI', sans-serif";
    lines.forEach((line, idx) => {
      ctx.fillText(line, cx - 420, 185 + idx * 44);
    });

    if (drawButton(ctx, cx - 120, 540, 240, 48, "BACK TO MENU", true) || Input.wasKeyPressed("Escape")) {
      state.screen = STATES.MENU;
    }
    ctx.restore();
  }

  function updateAndRenderPause(ctx) {
    const cx = CONFIG.WIDTH / 2;
    ctx.save();
    ctx.fillStyle = "rgba(9, 12, 16, 0.78)";
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.COLORS.ACCENT_AMBER;
    ctx.font = "bold 40px 'Segoe UI', sans-serif";
    ctx.fillText("PAUSED", cx, 210);

    if (drawButton(ctx, cx - 120, 270, 240, 48, "RESUME", true) || Input.wasKeyPressed("KeyP") || Input.wasKeyPressed("Escape")) {
      state.screen = STATES.PLAYING;
    }
    if (drawButton(ctx, cx - 120, 335, 240, 48, "RESTART LEVEL")) {
      Levels.loadLevel(state.currentLevel);
      state.screen = STATES.PLAYING;
    }
    if (drawButton(ctx, cx - 120, 400, 240, 48, "MAIN MENU")) {
      state.screen = STATES.MENU;
    }
    ctx.restore();
  }

  function updateAndRenderEndScreen(ctx, isWin) {
    const cx = CONFIG.WIDTH / 2;
    ctx.save();
    ctx.fillStyle = "rgba(9, 12, 16, 0.82)";
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    ctx.textAlign = "center";
    ctx.fillStyle = isWin ? CONFIG.COLORS.SUCCESS : CONFIG.COLORS.DANGER;
    ctx.font = "bold 42px 'Segoe UI', sans-serif";
    const title = isWin
      ? state.currentLevel === 1 ? "LEVEL 1 COMPLETE!" : "VICTORY! ALL CHAMBERS STABILIZED"
      : "SYSTEM FAILURE";
    ctx.fillText(title, cx, 210);

    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = "18px 'Segoe UI', sans-serif";
    ctx.fillText(state.outcomeReason, cx, 255);

    if (isWin) {
      const nextLabel = state.currentLevel === 1 ? "NEXT LEVEL (LEVEL 2)" : "PLAY AGAIN";
      if (drawButton(ctx, cx - 130, 310, 260, 48, nextLabel, true) || Input.wasKeyPressed("Enter")) {
        Levels.loadLevel(state.currentLevel === 1 ? 2 : 1);
        state.screen = STATES.PLAYING;
      }
    } else {
      if (drawButton(ctx, cx - 130, 310, 260, 48, "RETRY LEVEL", true) || Input.wasKeyPressed("KeyR") || Input.wasKeyPressed("Enter")) {
        Levels.loadLevel(state.currentLevel);
        state.screen = STATES.PLAYING;
      }
    }

    if (drawButton(ctx, cx - 130, 375, 260, 48, "MAIN MENU")) {
      state.screen = STATES.MENU;
    }
    ctx.restore();
  }

  function render(ctx) {
    if (state.screen === STATES.MENU) {
      updateAndRenderMenu(ctx);
    } else if (state.screen === STATES.INSTRUCTIONS) {
      updateAndRenderInstructions(ctx);
    } else if (state.screen === STATES.PAUSED) {
      updateAndRenderPause(ctx);
    } else if (state.screen === STATES.WIN) {
      updateAndRenderEndScreen(ctx, true);
    } else if (state.screen === STATES.LOSE) {
      updateAndRenderEndScreen(ctx, false);
    }
  }

  return {
    render
  };
})();
