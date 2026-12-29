/**
 * Global mutable game state for G1452: GLYPH TACHOMETER.
 */
window.G1452 = window.G1452 || {};

window.G1452.createInitialState = function createInitialState() {
  const { STATES } = window.G1452.CONFIG;
  return {
    screen: STATES.BOOT,
    currentLevel: 1,
    elapsedTime: 0,
    deltaTime: 0,
    fps: 0,
    frameCount: 0,
    isRunning: false,
    outcomeReason: ""
  };
};

window.G1452.state = window.G1452.createInitialState();
