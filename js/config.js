/**
 * Global configuration and constants for G1452: GLYPH TACHOMETER.
 */
window.G1452 = window.G1452 || {};

window.G1452.CONFIG = Object.freeze({
  TITLE: "G1452: GLYPH TACHOMETER",
  WIDTH: 1280,
  HEIGHT: 720,
  MAX_DT: 0.05,
  STATES: Object.freeze({
    BOOT: "BOOT",
    MENU: "MENU",
    INSTRUCTIONS: "INSTRUCTIONS",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    WIN: "WIN",
    LOSE: "LOSE"
  }),
  COLORS: Object.freeze({
    BG_DARK: "#11161f",
    GRID_LINE: "#1b2432",
    ACCENT_AMBER: "#f59e0b",
    ACCENT_CYAN: "#38bdf8",
    TEXT_PRIMARY: "#e6edf3",
    TEXT_MUTED: "#8b949e",
    DANGER: "#ef4444",
    SUCCESS: "#22c55e"
  }),
  PHYSICS: Object.freeze({
    GRAVITY: 1650,
    JUMP_VELOCITY: -590,
    MOVE_SPEED: 280,
    ACCEL: 2200,
    FRICTION: 1900,
    COURT_FLOOR_Y: 560,
    DAIS_Y: 542,
    DAIS_LEFT: 430,
    DAIS_RIGHT: 850,
    BOUND_MARGIN: 44
  })
});
