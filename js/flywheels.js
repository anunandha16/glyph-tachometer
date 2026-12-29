/**
 * Coupled Flywheel Mechanics: gear/belt coupling, rotational inertia, and spoked rendering.
 */
window.G1452 = window.G1452 || {};

window.G1452.Flywheels = (function () {
  const { CONFIG, TachometerNetwork } = window.G1452;

  const flywheels = [
    { id: "fw_left", nodeId: "node_left", x: 285, y: 415, radius: 34, ratio: 1.0, angle: 0, currentRpm: 0, targetRpm: 0 },
    { id: "fw_right", nodeId: "node_right", x: CONFIG.WIDTH - 285, y: 415, radius: 34, ratio: 1.0, angle: 0, currentRpm: 0, targetRpm: 0 },
    { id: "fw_center", nodeId: "hub", x: CONFIG.WIDTH * 0.5, y: 435, radius: 28, ratio: 1.25, angle: 0, currentRpm: 0, targetRpm: 0 }
  ];

  function update(dt) {
    const nodes = TachometerNetwork.getNodes();
    const avgRpm = TachometerNetwork.getAverageRpm();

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

      // Integrate angular rotation (radians per second = RPM / 60 * 2π)
      fw.angle += (fw.currentRpm / 60) * Math.PI * 2 * dt;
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

  function render(ctx) {
    const nodes = TachometerNetwork.getNodes();
    for (let i = 0; i < flywheels.length; i++) {
      renderDriveLink(ctx, flywheels[i], nodes);
    }
    for (let i = 0; i < flywheels.length; i++) {
      renderFlywheel(ctx, flywheels[i]);
    }
  }

  return {
    update,
    render,
    getFlywheels: () => flywheels
  };
})();
