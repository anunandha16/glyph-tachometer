/**
 * Ancient Mechanical Obelisk & Tachometer Network (2-node Level 1, multi-node Level 2).
 */
window.G1452 = window.G1452 || {};

window.G1452.TachometerNetwork = (function () {
  const { CONFIG, Input, Collision } = window.G1452;

  const MAX_RPM = 120;
  const MIN_RPM = 0;
  const RPM_STEP = 10;

  let nodes = [];
  let connections = [];
  let selectedNodeId = null;
  let pulseTime = 0;

  const hub = {
    x: CONFIG.WIDTH * 0.5,
    y: 505,
    radius: 26
  };

  function loadLevel(level) {
    selectedNodeId = null;
    if (level === 1) {
      nodes = [
        { id: "node_left", zoneId: "left_flywheel", label: "West Obelisk", x: 130, y: 350, radius: 22, active: true, rpm: 40, feedbackTimer: 0, lastDelta: 0 },
        { id: "node_right", zoneId: "right_flywheel", label: "East Obelisk", x: CONFIG.WIDTH - 130, y: 350, radius: 22, active: false, rpm: 0, feedbackTimer: 0, lastDelta: 0 }
      ];
      connections = [
        ["node_left", "hub"],
        ["node_right", "hub"],
        ["node_left", "node_right"]
      ];
    } else {
      nodes = [
        { id: "node_left", zoneId: "left_flywheel", label: "West Obelisk", x: 130, y: 350, radius: 22, active: true, rpm: 40, feedbackTimer: 0, lastDelta: 0 },
        { id: "node_center", zoneId: "center_tachometer", label: "Crown Conduit", x: CONFIG.WIDTH * 0.5, y: 290, radius: 22, active: false, rpm: 0, feedbackTimer: 0, lastDelta: 0 },
        { id: "node_right", zoneId: "right_flywheel", label: "East Obelisk", x: CONFIG.WIDTH - 130, y: 350, radius: 22, active: false, rpm: 0, feedbackTimer: 0, lastDelta: 0 }
      ];
      connections = [
        ["node_left", "node_center"],
        ["node_center", "node_right"],
        ["node_left", "hub"],
        ["node_center", "hub"],
        ["node_right", "hub"]
      ];
    }
  }

  function getPointById(id) {
    if (id === "hub") return hub;
    return nodes.find((n) => n.id === id) || null;
  }

  function toggleNode(node) {
    node.active = !node.active;
    if (node.active && node.rpm === 0) {
      node.rpm = 30;
    } else if (!node.active) {
      node.rpm = 0;
    }
    selectedNodeId = node.id;
    if (window.G1452.AudioSys) window.G1452.AudioSys.playToggle(node.active);
  }

  function adjustNodeSpeed(node, delta) {
    if (!node) return;
    const prev = node.rpm;
    node.rpm = Math.max(MIN_RPM, Math.min(MAX_RPM, node.rpm + delta));
    node.active = node.rpm > 0;
    if (node.rpm !== prev) {
      node.feedbackTimer = 0.75;
      node.lastDelta = node.rpm - prev;
      if (window.G1452.AudioSys) window.G1452.AudioSys.playRpmTick(delta > 0);
    }
    selectedNodeId = node.id;
  }

  function getTargetNodeForKeyboard() {
    const activeZone = Collision.getActiveZone();
    if (activeZone) {
      const zoneNode = nodes.find((n) => n.zoneId === activeZone.id);
      if (zoneNode) return zoneNode;
    }
    if (selectedNodeId) {
      return nodes.find((n) => n.id === selectedNodeId) || nodes[0];
    }
    return nodes[0] || null;
  }

  function update(dt) {
    pulseTime += dt;

    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].feedbackTimer > 0) {
        nodes[i].feedbackTimer = Math.max(0, nodes[i].feedbackTimer - dt);
      }
    }

    // Mouse click selection on nodes or +/- speed buttons
    if (Input.mouse.justPressed) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const btnY = n.y + n.radius + 32;
        // Minus button: [n.x - 36, btnY - 10, 22, 20]
        if (
          Input.mouse.x >= n.x - 36 && Input.mouse.x <= n.x - 14 &&
          Input.mouse.y >= btnY - 10 && Input.mouse.y <= btnY + 10
        ) {
          adjustNodeSpeed(n, -RPM_STEP);
          break;
        }
        // Plus button: [n.x + 14, btnY - 10, 22, 20]
        if (
          Input.mouse.x >= n.x + 14 && Input.mouse.x <= n.x + 36 &&
          Input.mouse.y >= btnY - 10 && Input.mouse.y <= btnY + 10
        ) {
          adjustNodeSpeed(n, RPM_STEP);
          break;
        }

        const dx = Input.mouse.x - n.x;
        const dy = Input.mouse.y - n.y;
        if (dx * dx + dy * dy <= (n.radius + 10) * (n.radius + 10)) {
          toggleNode(n);
          break;
        }
      }
    }

    // Keyboard [E] interaction when player is inside a matching zone
    if (Input.wasKeyPressed("KeyE")) {
      const activeZone = Collision.getActiveZone();
      if (activeZone) {
        const targetNode = nodes.find((n) => n.zoneId === activeZone.id);
        if (targetNode) {
          toggleNode(targetNode);
        }
      }
    }

    // Keyboard speed adjustments: Q / Equal (+) to increase, Z / Minus (-) to decrease
    if (Input.wasKeyPressed("KeyQ") || Input.wasKeyPressed("Equal") || Input.wasKeyPressed("NumpadAdd")) {
      adjustNodeSpeed(getTargetNodeForKeyboard(), RPM_STEP);
    }
    if (Input.wasKeyPressed("KeyZ") || Input.wasKeyPressed("Minus") || Input.wasKeyPressed("NumpadSubtract")) {
      adjustNodeSpeed(getTargetNodeForKeyboard(), -RPM_STEP);
    }
  }

  function getAverageRpm() {
    if (nodes.length === 0) return 0;
    const sum = nodes.reduce((acc, n) => acc + n.rpm, 0);
    return Math.round(sum / nodes.length);
  }

  function getActiveNodeCount() {
    return nodes.filter((n) => n.active).length;
  }

  function getTotalNodeCount() {
    return nodes.length;
  }

  function getNetworkPower() {
    if (nodes.length === 0) return 0;
    return getActiveNodeCount() / nodes.length;
  }

  function renderConnections(ctx) {
    for (let i = 0; i < connections.length; i++) {
      const [idA, idB] = connections[i];
      const a = getPointById(idA);
      const b = getPointById(idB);
      if (!a || !b) continue;

      const aActive = idA === "hub" ? getActiveNodeCount() > 0 : a.active;
      const bActive = idB === "hub" ? getActiveNodeCount() > 0 : b.active;
      const linkActive = aActive && bActive;

      ctx.save();
      ctx.strokeStyle = linkActive ? "rgba(56, 189, 248, 0.75)" : "rgba(100, 116, 139, 0.3)";
      ctx.lineWidth = linkActive ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Animated energy pulse along active links
      if (linkActive) {
        const t = (pulseTime * 0.65 + i * 0.25) % 1;
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function renderHub(ctx) {
    const power = getNetworkPower();
    const avgRpm = getAverageRpm();
    ctx.save();
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = power > 0 ? "#f59e0b" : "#475569";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, hub.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tachometer needle arc
    const needleAngle = -Math.PI * 0.8 + (avgRpm / MAX_RPM) * Math.PI * 1.6;
    ctx.strokeStyle = avgRpm >= 100 ? "#ef4444" : "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(hub.x, hub.y);
    ctx.lineTo(hub.x + Math.cos(needleAngle) * (hub.radius - 6), hub.y + Math.sin(needleAngle) * (hub.radius - 6));
    ctx.stroke();

    ctx.fillStyle = "#e6edf3";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${avgRpm} RPM`, hub.x, hub.y + hub.radius + 14);
    ctx.restore();
  }

  function renderNodes(ctx) {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const isSelected = n.id === selectedNodeId;

      ctx.save();
      if (n.active) {
        const glow = ctx.createRadialGradient(n.x, n.y, 4, n.x, n.y, n.radius + 16);
        glow.addColorStop(0, "rgba(56, 189, 248, 0.55)");
        glow.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius + 16, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = n.active ? "#0f172a" : "#1f2937";
      ctx.strokeStyle = isSelected ? "#fde68a" : n.active ? "#38bdf8" : "#64748b";
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner glyph core
      ctx.fillStyle = n.active ? "#38bdf8" : "#475569";
      ctx.beginPath();
      ctx.arc(n.x, n.y, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = n.active ? "#e6edf3" : "#94a3b8";
      ctx.font = "11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(n.label, n.x, n.y + n.radius + 15);

      // RPM readout and [-] / [+] speed control buttons
      const btnY = n.y + n.radius + 32;
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1;
      ctx.fillRect(n.x - 36, btnY - 10, 22, 20);
      ctx.strokeRect(n.x - 36, btnY - 10, 22, 20);
      ctx.fillRect(n.x + 14, btnY - 10, 22, 20);
      ctx.strokeRect(n.x + 14, btnY - 10, 22, 20);

      ctx.fillStyle = "#e6edf3";
      ctx.font = "bold 13px Consolas, monospace";
      ctx.fillText("-", n.x - 25, btnY + 4);
      ctx.fillText("+", n.x + 25, btnY + 4);

      ctx.fillStyle = n.rpm >= 100 ? "#ef4444" : "#38bdf8";
      ctx.font = "bold 12px Consolas, monospace";
      ctx.fillText(`${n.rpm}`, n.x, btnY + 4);

      // Visual feedback flash on speed change
      if (n.feedbackTimer > 0) {
        ctx.fillStyle = n.lastDelta > 0 ? "#22c55e" : "#f59e0b";
        ctx.font = "bold 12px Consolas, monospace";
        const sign = n.lastDelta > 0 ? "+" : "";
        ctx.fillText(`${sign}${n.lastDelta} RPM`, n.x, n.y - n.radius - 10);
      }
      ctx.restore();
    }
  }

  function render(ctx) {
    renderConnections(ctx);
    renderHub(ctx);
    renderNodes(ctx);
  }

  // Initialize Level 1 by default
  loadLevel(1);

  return {
    loadLevel,
    update,
    render,
    getActiveNodeCount,
    getTotalNodeCount,
    getNetworkPower,
    getAverageRpm,
    getNodes: () => nodes
  };
})();
