/**
 * Fragile Crystal Payload & Tilting Beam balancing mechanics.
 */
window.G1452 = window.G1452 || {};

window.G1452.CrystalBeam = (function () {
  const { CONFIG, Flywheels } = window.G1452;

  const BEAM_X = CONFIG.WIDTH * 0.5;
  const BEAM_Y = 365;
  const BEAM_HALF_LEN = 130;
  let safeZoneHalf = 36;
  const MAX_TILT = 0.42;

  let beamAngle = 0;
  let crystalOffset = 0; // -BEAM_HALF_LEN .. +BEAM_HALF_LEN
  let crystalVel = 0;
  let crystalShattered = false;
  let crystalIntegrity = 100; // 0..100
  let externalTorque = 0; // Used by desert wind in Level 2
  let stabilityProgress = 0; // 0..1

  function reset(levelNum = 1) {
    beamAngle = 0;
    crystalOffset = levelNum === 2 ? 14 : 0;
    crystalVel = 0;
    crystalShattered = false;
    crystalIntegrity = 100;
    externalTorque = 0;
    stabilityProgress = 0;
    safeZoneHalf = levelNum === 2 ? 26 : 36;
  }

  function setExternalTorque(torque) {
    externalTorque = torque;
  }

  function isCrystalInSafeZone() {
    return !crystalShattered && Math.abs(crystalOffset) <= safeZoneHalf;
  }

  function update(dt) {
    if (crystalShattered) return;

    const fws = Flywheels.getFlywheels();
    const leftRpm = fws[0] ? fws[0].currentRpm : 0;
    const rightRpm = fws[1] ? fws[1].currentRpm : 0;

    // Difference in flywheel speeds tilts the beam; external torque (wind) also pushes it
    const flywheelTorque = (rightRpm - leftRpm) * 0.0045;
    const targetAngle = Math.max(-MAX_TILT, Math.min(MAX_TILT, flywheelTorque + externalTorque));

    beamAngle += (targetAngle - beamAngle) * Math.min(1, dt * 5);

    // Crystal slides along the tilted beam
    crystalVel += Math.sin(beamAngle) * 420 * dt;
    crystalVel *= Math.max(0, 1 - 1.8 * dt);
    crystalOffset += crystalVel * dt;

    if (Math.abs(crystalOffset) > BEAM_HALF_LEN - 5) {
      crystalShattered = true;
      crystalIntegrity = 0;
    }

    // Track stability progress & crystal integrity damage outside safe zone
    if (isCrystalInSafeZone()) {
      if (leftRpm > 0 || rightRpm > 0) {
        stabilityProgress = Math.min(1, stabilityProgress + dt * 0.08);
      }
      crystalIntegrity = Math.min(100, crystalIntegrity + dt * 4);
    } else {
      crystalIntegrity = Math.max(0, crystalIntegrity - dt * 18);
      if (crystalIntegrity <= 0) {
        crystalShattered = true;
      }
    }
  }

  function render(ctx) {
    const inSafe = isCrystalInSafeZone();

    ctx.save();
    ctx.translate(BEAM_X, BEAM_Y);

    // Fulcrum pedestal
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(-16, 26);
    ctx.lineTo(16, 26);
    ctx.lineTo(0, 2);
    ctx.closePath();
    ctx.fill();

    // Tilting beam
    ctx.save();
    ctx.rotate(beamAngle);

    ctx.fillStyle = "#78350f";
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2;
    ctx.fillRect(-BEAM_HALF_LEN, -6, BEAM_HALF_LEN * 2, 12);
    ctx.strokeRect(-BEAM_HALF_LEN, -6, BEAM_HALF_LEN * 2, 12);

    // Central safe zone marker
    ctx.fillStyle = inSafe ? "rgba(34, 197, 94, 0.45)" : "rgba(56, 189, 248, 0.25)";
    ctx.fillRect(-safeZoneHalf, -7, safeZoneHalf * 2, 14);
    ctx.strokeStyle = inSafe ? "#22c55e" : "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-safeZoneHalf, -7, safeZoneHalf * 2, 14);

    // Fragile Crystal Payload with subtle levitation pulse
    if (!crystalShattered) {
      const hoverPulse = Math.sin(performance.now() * 0.005) * 2;
      ctx.save();
      ctx.translate(crystalOffset, -22 + hoverPulse);
      ctx.fillStyle = inSafe ? "#38bdf8" : "#f59e0b";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(11, 0);
      ctx.lineTo(0, 14);
      ctx.lineTo(-11, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Balance indicator bar below fulcrum
    const barW = 180;
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.fillRect(-barW / 2, 34, barW, 8);
    ctx.fillStyle = "rgba(34, 197, 94, 0.5)";
    const safeW = (safeZoneHalf / BEAM_HALF_LEN) * barW;
    ctx.fillRect(-safeW / 2, 34, safeW, 8);

    if (!crystalShattered) {
      const markerX = (crystalOffset / BEAM_HALF_LEN) * (barW / 2);
      ctx.fillStyle = inSafe ? "#22c55e" : "#ef4444";
      ctx.fillRect(markerX - 3, 32, 6, 12);

      // Crystal integrity & warning feedback
      ctx.fillStyle = inSafe ? "#94a3b8" : "#ef4444";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.textAlign = "center";
      const statusText = inSafe
        ? `INTEGRITY: ${Math.round(crystalIntegrity)}%`
        : `WARNING: UNSTABLE! (${Math.round(crystalIntegrity)}%)`;
      ctx.fillText(statusText, 0, 56);
    } else {
      ctx.fillStyle = "#ef4444";
      ctx.font = "bold 12px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CRYSTAL SHATTERED!", 0, 56);
    }

    ctx.restore();
  }

  return {
    reset,
    update,
    render,
    setExternalTorque,
    isCrystalInSafeZone,
    isCrystalShattered: () => crystalShattered,
    isFailed: () => crystalShattered || crystalIntegrity <= 0,
    getIntegrity: () => crystalIntegrity,
    getStabilityProgress: () => stabilityProgress
  };
})();
