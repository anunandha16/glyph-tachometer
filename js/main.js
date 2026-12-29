/**
 * Main entry point and requestAnimationFrame game loop for G1452: GLYPH TACHOMETER.
 */
window.G1452 = window.G1452 || {};

(function () {
  const { CONFIG, Input, Environment, Collision, TachometerNetwork, Flywheels, CrystalBeam, Player, Levels, HUD, Screens } = window.G1452;
  const state = window.G1452.state;

  let canvas = null;
  let ctx = null;
  let lastTimestamp = 0;
  let fpsTimer = 0;
  let fpsFrames = 0;

  function init() {
    canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      throw new Error("Game canvas element #gameCanvas not found.");
    }

    ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D rendering context could not be initialized.");
    }

    canvas.width = CONFIG.WIDTH;
    canvas.height = CONFIG.HEIGHT;

    Input.init(canvas);
    Levels.loadLevel(1);
    state.screen = CONFIG.STATES.MENU;

    state.isRunning = true;
    lastTimestamp = performance.now();
    requestAnimationFrame(gameLoop);
  }

  function update(dt) {
    state.deltaTime = dt;
    state.elapsedTime += dt;
    state.frameCount += 1;

    fpsTimer += dt;
    fpsFrames += 1;
    if (fpsTimer >= 0.5) {
      state.fps = Math.round(fpsFrames / fpsTimer);
      fpsTimer = 0;
      fpsFrames = 0;
    }

    if (Input.wasKeyPressed("KeyM") && window.G1452.AudioSys) {
      window.G1452.AudioSys.toggleMute();
    }

    if (state.screen === CONFIG.STATES.PLAYING) {
      if (Input.wasKeyPressed("KeyP") || Input.wasKeyPressed("Escape")) {
        state.screen = CONFIG.STATES.PAUSED;
      } else if (Input.wasKeyPressed("KeyR")) {
        Levels.loadLevel(state.currentLevel);
      } else {
        Environment.update(dt);
        Levels.update(dt);
        TachometerNetwork.update(dt);
        Flywheels.update(dt);
        CrystalBeam.update(dt);
        Player.update(dt);
      }
    }
    Input.endFrame();
  }

  function renderGrid() {
    ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
    ctx.lineWidth = 1;
    const step = 40;

    ctx.beginPath();
    for (let x = 0; x <= CONFIG.WIDTH; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CONFIG.HEIGHT);
    }
    for (let y = 0; y <= CONFIG.HEIGHT; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(CONFIG.WIDTH, y);
    }
    ctx.stroke();
  }

  function renderFoundationStatus() {
    const activeKeys = Input.getActiveKeys();
    const keysLabel = activeKeys.length > 0 ? activeKeys.join(", ") : "None";
    const mouseLabel = `(${Math.round(Input.mouse.x)}, ${Math.round(Input.mouse.y)}) ${Input.mouse.isDown ? "[DOWN]" : "[UP]"}`;

    // Compact top-left telemetry bar so the monolith court remains unobstructed
    ctx.fillStyle = "rgba(11, 14, 20, 0.72)";
    ctx.fillRect(16, 16, 470, 56);
    ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 16, 470, 56);

    ctx.fillStyle = CONFIG.COLORS.ACCENT_AMBER;
    ctx.textAlign = "left";
    ctx.font = "bold 14px 'Segoe UI', sans-serif";
    ctx.fillText(`${CONFIG.TITLE}  —  Phase 2: Monolith Court`, 28, 38);

    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.font = "12px Consolas, monospace";
    ctx.fillText(`FPS: ${state.fps} | Keys: ${keysLabel} | Mouse: ${mouseLabel}`, 28, 58);

    // Subtle reticle at mouse position
    ctx.strokeStyle = Input.mouse.isDown ? CONFIG.COLORS.ACCENT_AMBER : CONFIG.COLORS.ACCENT_CYAN;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(Input.mouse.x, Input.mouse.y, 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  function render() {
    Environment.render(ctx);
    TachometerNetwork.render(ctx);
    Flywheels.render(ctx);
    CrystalBeam.render(ctx);
    Collision.render(ctx);
    Player.render(ctx);
    Levels.render(ctx);
    HUD.render(ctx);
    Screens.render(ctx);
  }

  function gameLoop(timestamp) {
    if (!state.isRunning) return;

    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), CONFIG.MAX_DT);

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  window.addEventListener("DOMContentLoaded", init);
})();
