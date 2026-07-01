class SimulatedBCIDevice extends EventTarget {
  constructor() {
    super();
    this.connected = false;
    this.attention = 0.45;
    this.meditation = 0.50;
    this._timer = null;
  }

  connect() {
    if (this.connected) return;

    this.connected = true;
    this._timer = setInterval(() => this._tick(), 100);
    this.dispatchEvent(new Event("connect"));
  }

  disconnect() {
    if (!this.connected) return;

    this.connected = false;
    clearInterval(this._timer);
    this._timer = null;
    this.dispatchEvent(new Event("disconnect"));
  }

  _tick() {
    this.attention = this._walk(this.attention);
    this.meditation = this._walk(this.meditation);

    this.dispatchEvent(
      new CustomEvent("data", {
        detail: {
          attention: this.attention,
          meditation: this.meditation
        }
      })
    );

    if (Math.random() < 0.01) {
      this.blink();
    }
  }

  _walk(value) {
    value += (Math.random() - 0.5) * 0.12;
    return Math.max(0, Math.min(1, value));
  }

  blink() {
    if (!this.connected) return;
    this.dispatchEvent(new Event("blink"));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const device = new SimulatedBCIDevice();

  const connectBtn = document.getElementById("connectBtn");
  const blinkBtn = document.getElementById("blinkBtn");
  const resetBtn = document.getElementById("resetBtn");

  const status = document.getElementById("status");
  const attnBar = document.querySelector("#attn span");
  const medBar = document.querySelector("#med span");
  const attnValue = document.getElementById("attnValue");
  const medValue = document.getElementById("medValue");
  const eventLog = document.getElementById("eventLog");

  const orb = document.getElementById("orb");
  const pulse = document.getElementById("pulse");
  const rig = document.getElementById("rig");
  const hud3d = document.getElementById("hud3d");

  function percent(value) {
    return Math.round(value * 100);
  }

  function writeLog(message) {
    eventLog.textContent = message;
  }

  function updateBars(attention, meditation) {
    const attentionPercent = percent(attention);
    const meditationPercent = percent(meditation);

    attnBar.style.width = `${attentionPercent}%`;
    medBar.style.width = `${meditationPercent}%`;

    attnValue.textContent = `${attentionPercent}%`;
    medValue.textContent = `${meditationPercent}%`;
  }

  function updateVR(attention, meditation) {
    const y = 1.0 + attention * 1.8;
    const radius = 0.35 + attention * 0.75;

    orb.setAttribute("position", `0 ${y} -3`);
    orb.setAttribute("radius", radius);

    // Color azul fijo para la esfera/círculo
    orb.setAttribute("color", "#2a9df4");

    hud3d.setAttribute(
      "value",
      `Atencion: ${percent(attention)}%\nMeditacion: ${percent(meditation)}%\nEspacio = parpadeo`
    );

    pulse.setAttribute("position", `0 ${y} -3`);
  }

  function triggerBlinkEffect() {
    pulse.setAttribute("visible", true);
    pulse.setAttribute("scale", "1 1 1");
    pulse.setAttribute("material", "opacity", 0.8);

    pulse.setAttribute("animation__grow", {
      property: "scale",
      to: "3 3 3",
      dur: 450,
      easing: "easeOutQuad"
    });

    pulse.setAttribute("animation__fade", {
      property: "material.opacity",
      to: 0,
      dur: 450,
      easing: "easeOutQuad"
    });

    setTimeout(() => {
      pulse.setAttribute("visible", false);
      pulse.removeAttribute("animation__grow");
      pulse.removeAttribute("animation__fade");
    }, 500);

    moveUserForward();
    writeLog("Parpadeo detectado: el usuario avanzó 0.8 metros.");
  }

  function moveUserForward() {
    const position = rig.getAttribute("position");
    let newZ = position.z - 0.8;

    if (newZ < -7) {
      newZ = 4;
      writeLog("Has llegado al límite. Posición reiniciada.");
    }

    rig.setAttribute("animation__move", {
      property: "position",
      to: `${position.x} ${position.y} ${newZ}`,
      dur: 300,
      easing: "easeOutQuad"
    });
  }

  function resetPosition() {
    rig.setAttribute("position", "0 1.6 4");
    writeLog("Posición del usuario reiniciada.");
  }

  device.addEventListener("connect", () => {
    status.textContent = "Conectado";
    status.classList.remove("off");
    status.classList.add("on");
    connectBtn.textContent = "Desconectar dispositivo";
    writeLog("Dispositivo BCI simulado conectado.");
  });

  device.addEventListener("disconnect", () => {
    status.textContent = "Desconectado";
    status.classList.remove("on");
    status.classList.add("off");
    connectBtn.textContent = "Conectar dispositivo";
    writeLog("Dispositivo desconectado.");
  });

  device.addEventListener("data", (event) => {
    const { attention, meditation } = event.detail;

    updateBars(attention, meditation);
    updateVR(attention, meditation);
  });

  device.addEventListener("blink", () => {
    triggerBlinkEffect();
  });

  connectBtn.addEventListener("click", () => {
    if (device.connected) {
      device.disconnect();
    } else {
      device.connect();
    }
  });

  blinkBtn.addEventListener("click", () => {
    device.blink();
  });

  resetBtn.addEventListener("click", () => {
    resetPosition();
  });

  orb.addEventListener("click", () => {
    device.blink();
  });

  window.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
      event.preventDefault();
      device.blink();
    }

    if (event.code === "KeyR") {
      resetPosition();
    }
  });

  updateBars(device.attention, device.meditation);
  updateVR(device.attention, device.meditation);
});