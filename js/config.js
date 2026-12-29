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
  })
});
