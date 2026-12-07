const PRESETS = {
  field: {
    temp: 33.1,
    humidity: 68.9,
    pressureHpa: 1008.4,
    mq135Raw: 290,
    rainDetected: true,
    gasDetected: true,
    alert: "Rain & elevated MQ135 gas response detected"
  },
  wokwi: {
    temp: 24.0,
    humidity: 40.0,
    pressureHpa: 1013.27,
    mq135Raw: 420,
    rainDetected: false,
    gasDetected: false,
    alert: "Wokwi simulation baseline nominal"
  },
  baseline: {
    temp: 25.0,
    humidity: 50.0,
    pressureHpa: 999.0,
    mq135Raw: 1455,
    rainDetected: false,
    gasDetected: false,
    alert: "Blynk dashboard reference snapshot"
  }
};

let current = { ...PRESETS.field };
let streaming = true;

const el = (id) => document.getElementById(id);

function computeAltitudeMeters(pressureHpa, seaLevelHpa = 1013.25) {
  return 44330 * (1 - Math.pow(pressureHpa / seaLevelHpa, 1 / 5.255));
}

function computeAdcVoltage(adcRaw, vRef = 3.3) {
  const clamped = Math.max(0, Math.min(4095, adcRaw));
  return (clamped / 4095) * vRef;
}

function render() {
  const altitude = computeAltitudeMeters(current.pressureHpa);
  const adcVoltage = computeAdcVoltage(current.mq135Raw);
  const rainCode = current.rainDetected ? 1 : 0;

  el("tempVal").textContent = `${current.temp.toFixed(1)} °C`;
  el("humVal").textContent = `${current.humidity.toFixed(1)} %`;
  el("presVal").textContent = `${current.pressureHpa.toFixed(2)} hPa`;
  el("altMeta").textContent = `Est. Altitude: ${altitude.toFixed(1)} m (I²C GPIO 21/22)`;

  el("aqRawVal").textContent = `${Math.round(current.mq135Raw)} raw`;
  el("aqVoltMeta").textContent = `12-bit ADC (GPIO 35): ${adcVoltage.toFixed(2)} V`;

  el("rainVal").textContent = current.rainDetected ? "RAIN DETECTED" : "NO RAIN";
  el("rainVal").className = `card-value ${current.rainDetected ? "tag-alert" : "tag-ok"}`;
  el("rainCodeMeta").textContent = `GPIO 27 · R = ${rainCode}`;

  el("gasVal").textContent = current.gasDetected ? "GAS DETECTED" : "NORMAL AIR";
  el("gasVal").className = `card-value ${current.gasDetected ? "tag-alert" : "tag-ok"}`;

  el("contextAlert").textContent = current.alert;
  el("lastUpdated").textContent = new Date().toLocaleTimeString();
}

function stepTelemetry() {
  if (!streaming) return;
  const jitter = (amount) => (Math.random() - 0.5) * 2 * amount;
  current.temp = Number((current.temp + jitter(0.15)).toFixed(1));
  current.humidity = Number(Math.max(10, Math.min(99, current.humidity + jitter(0.4))).toFixed(1));
  current.pressureHpa = Number((current.pressureHpa + jitter(0.25)).toFixed(2));
  current.mq135Raw = Math.max(0, Math.min(4095, Math.round(current.mq135Raw + jitter(12))));
  render();
}

el("presetSelect").addEventListener("change", (e) => {
  current = { ...PRESETS[e.target.value] };
  render();
});

el("toggleStreamBtn").addEventListener("click", (e) => {
  streaming = !streaming;
  e.target.textContent = streaming ? "Pause Stream" : "Resume Stream";
  e.target.classList.toggle("paused", !streaming);
  el("nodeStatus").textContent = streaming
    ? "ESP32 Online · Wi-Fi Connected"
    : "Stream Paused · Showing Last Snapshot";
});

render();
setInterval(stepTelemetry, 3000);
