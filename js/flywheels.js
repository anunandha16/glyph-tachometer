/**
 * Coupled Flywheel Mechanics: gear/belt coupling, rotational inertia, and spoked rendering.
 */
window.G1452 = window.G1452 || {};

window.G1452.Flywheels = (function () {
  const { CONFIG, TachometerNetwork } = window.G1452;

  const MAX_RPM = 120;
  const SAFE_MIN_RPM = 40;
  const SAFE_MAX_RPM = 85;
  const REDLINE_RPM = 100;
  const REDLINE_FAIL_SECONDS = 2.5;

  let redlineStress = 0; // 0..1
  let redlineFailed = false;

  const flywheels = [
    { id: "fw_left", nodeId: "node_left", x: 285, y: 415, radius: 34, ratio: 1.0, angle: 0, currentRpm: 0, targetRpm: 0 },
    { id: "fw_right", nodeId: "node_right", x: CONFIG.WIDTH - 285, y: 415, radius: 34, ratio: 1.0, angle: 0, currentRpm: 0, targetRpm: 0 },
    { id: "fw_center", nodeId: "hub", x: CONFIG.WIDTH * 0.5, y: 435, radius: 28, ratio: 1.25, angle: 0, currentRpm: 0, targetRpm: 0 }
  ];

  function reset() {
    redlineStress = 0;
    redlineFailed = false;
    for (let i = 0; i < flywheels.length; i++) {
      flywheels[i].angle = 0;
      flywheels[i].currentRpm = 0;
      flywheels[i].targetRpm = 0;
    }
  }

  function update(dt) {
    const nodes = TachometerNetwork.getNodes();
    const avgRpm = TachometerNetwork.getAverageRpm();
    let anyRedline = false;

    for (let i = 0; i < flywheels.length; i++) {
      const fw = flywheels[i];
      if (fw.nodeId === "hub") {
        fw.targetRpm = avgRpm * fw.ratio;
      } else {
        const source = nodes.find((n) => n.id === fw.nodeId);
        fw.targetRpm = source ? source.rpm * fw.ratio : 0;
      }

      // Smooth rotational inertia
      fw.currentRpm += (fw.targetRpm - fw.currentRpm) * Math.min(1, dt * 4.5);
      if (Math.abs(fw.currentRpm) < 0.1 && fw.targetRpm === 0) {
        fw.currentRpm = 0;
      }

      if (fw.currentRpm >= REDLINE_RPM) {
        anyRedline = true;
      }

      // Integrate angular rotation (radians per second = RPM / 60 * 2π)
      fw.angle += (fw.currentRpm / 60) * Math.PI * 2 * dt;
    }

    if (anyRedline) {
      redlineStress = Math.min(1, redlineStress + dt / REDLINE_FAIL_SECONDS);
      if (redlineStress >= 1) {
        redlineFailed = true;
      }
    } else {
      redlineStress = Math.max(0, redlineStress - dt * 0.6);
    }
  }

  function renderDriveLink(ctx, fw, nodes) {
    let targetX = CONFIG.WIDTH * 0.5;
    let targetY = 505;
    if (fw.nodeId !== "hub") {
      const node = nodes.find((n) => n.id === fw.nodeId);
      if (node) {
        targetX = node.x;
        targetY = node.y;
      }
    }

    ctx.save();
    ctx.strokeStyle = fw.currentRpm > 5 ? "rgba(245, 158, 11, 0.65)" : "rgba(100, 116, 139, 0.35)";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(fw.x, fw.y);
    ctx.lineTo(targetX, targetY);
    ctx.stroke();
    ctx.restore();
  }

  function renderFlywheel(ctx, fw) {
    const isAccelerating = Math.abs(fw.targetRpm - fw.currentRpm) > 2;

    ctx.save();
    ctx.translate(fw.x, fw.y);

    // Subtle rim glow when accelerating/decelerating
    if (isAccelerating) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, fw.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(fw.angle);

    // Outer brass/stone rim
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = fw.currentRpm >= 100 ? "#ef4444" : "#d97706";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, fw.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 6 rotating spokes
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    for (let s = 0; s < 6; s++) {
      const a = (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (fw.radius - 3), Math.sin(a) * (fw.radius - 3));
      ctx.stroke();
    }

    // High-RPM motion blur arc
    if (fw.currentRpm > 70) {
      ctx.strokeStyle = fw.currentRpm >= 100 ? "rgba(239, 68, 68, 0.35)" : "rgba(245, 158, 11, 0.3)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, fw.radius - 6, 0, Math.PI * 0.85);
      ctx.stroke();
    }

    // Center axle cap
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Coupled RPM readout below flywheel
    ctx.save();
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(fw.currentRpm)} RPM`, fw.x, fw.y + fw.radius + 14);
    ctx.restore();
  }

  function renderMasterGauge(ctx) {
    const gx = CONFIG.WIDTH * 0.5;
    const gy = 86;
    const r = 46;
    const startA = Math.PI * 0.8;
    const sweep = Math.PI * 1.4;

    const maxRpm = flywheels.reduce((m, fw) => Math.max(m, fw.currentRpm), 0);
    const clampedRpm = Math.min(MAX_RPM, maxRpm);
    const isWarning = clampedRpm >= SAFE_MAX_RPM && clampedRpm < REDLINE_RPM;
    const isRedline = clampedRpm >= REDLINE_RPM;

    ctx.save();
    // Gauge backing
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = isRedline ? "#ef4444" : isWarning ? "#f59e0b" : "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, r + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Safe range arc (green)
    const safeStart = startA + (SAFE_MIN_RPM / MAX_RPM) * sweep;
    const safeEnd = startA + (SAFE_MAX_RPM / MAX_RPM) * sweep;
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(gx, gy, r - 4, safeStart, safeEnd);
    ctx.stroke();

    // Warning range arc (amber)
    const warnEnd = startA + (REDLINE_RPM / MAX_RPM) * sweep;
    ctx.strokeStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(gx, gy, r - 4, safeEnd, warnEnd);
    ctx.stroke();

    // Redline arc (red)
    ctx.strokeStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(gx, gy, r - 4, warnEnd, startA + sweep);
    ctx.stroke();

    // Needle
    const needleA = startA + (clampedRpm / MAX_RPM) * sweep;
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(needleA) * (r - 10), gy + Math.sin(needleA) * (r - 10));
    ctx.stroke();

    ctx.fillStyle = "#e6edf3";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(maxRpm)} RPM`, gx, gy + 26);

    if (isRedline) {
      ctx.fillStyle = "#ef4444";
      ctx.font = "bold 12px 'Segoe UI', sans-serif";
      ctx.fillText(`REDLINE! ${Math.round(redlineStress * 100)}%`, gx, gy + r + 22);
    } else if (isWarning) {
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.fillText("APPROACHING REDLINE", gx, gy + r + 22);
    }
    ctx.restore();
  }

  function render(ctx) {
    const nodes = TachometerNetwork.getNodes();
    for (let i = 0; i < flywheels.length; i++) {
      renderDriveLink(ctx, flywheels[i], nodes);
    }
    for (let i = 0; i < flywheels.length; i++) {
      renderFlywheel(ctx, flywheels[i]);
    }
    renderMasterGauge(ctx);
  }

  return {
    reset,
    update,
    render,
    getFlywheels: () => flywheels,
    isRedlineFailed: () => redlineFailed,
    getRedlineStress: () => redlineStress
  };
})();
