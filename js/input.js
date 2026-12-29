/**
 * Keyboard and mouse input handler mapped to logical canvas coordinates.
 */
window.G1452 = window.G1452 || {};

window.G1452.Input = (function () {
  const keysDown = new Set();
  const keysPressed = new Set();

  const mouse = {
    x: 0,
    y: 0,
    isDown: false,
    justPressed: false,
    justReleased: false
  };

  let targetCanvas = null;

  function updateMousePosition(event) {
    if (!targetCanvas) return;
    const rect = targetCanvas.getBoundingClientRect();
    const scaleX = targetCanvas.width / rect.width;
    const scaleY = targetCanvas.height / rect.height;
    mouse.x = (event.clientX - rect.left) * scaleX;
    mouse.y = (event.clientY - rect.top) * scaleY;
  }

  function onKeyDown(event) {
    const code = event.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      event.preventDefault();
    }
    if (!keysDown.has(code)) {
      keysPressed.add(code);
    }
    keysDown.add(code);
  }

  function onKeyUp(event) {
    keysDown.delete(event.code);
  }

  function onMouseMove(event) {
    updateMousePosition(event);
  }

  function onMouseDown(event) {
    if (event.button !== 0) return;
    updateMousePosition(event);
    if (!mouse.isDown) {
      mouse.justPressed = true;
    }
    mouse.isDown = true;
  }

  function onMouseUp(event) {
    if (event.button !== 0) return;
    updateMousePosition(event);
    mouse.isDown = false;
    mouse.justReleased = true;
  }

  function onBlur() {
    keysDown.clear();
    keysPressed.clear();
    mouse.isDown = false;
  }

  function init(canvas) {
    targetCanvas = canvas;
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
  }

  function endFrame() {
    keysPressed.clear();
    mouse.justPressed = false;
    mouse.justReleased = false;
  }

  function isKeyDown(code) {
    return keysDown.has(code);
  }

  function wasKeyPressed(code) {
    return keysPressed.has(code);
  }

  function getActiveKeys() {
    return Array.from(keysDown);
  }

  return {
    init,
    endFrame,
    isKeyDown,
    wasKeyPressed,
    getActiveKeys,
    mouse
  };
})();
