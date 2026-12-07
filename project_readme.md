# IoT-Enabled Real-Time Weather and Environmental Monitoring System

A complete web-based telemetry dashboard, simulation viewer, and technical documentation portal for an **ESP32-based IoT Real-Time Weather and Environmental Monitoring System**, engineered for zero-configuration deployment on **Vercel**.

---

## Table of Contents

1. [Project Metadata & Credits](#1-project-metadata--credits)
2. [Abstract & Problem Statement](#2-abstract--problem-statement)
3. [System Architecture & Data Pipeline](#3-system-architecture--data-pipeline)
4. [Hardware Specifications, Gallery & Pin Mapping](#4-hardware-specifications-gallery--pin-mapping)
5. [Prototype Assembly & Hardware Integration](#5-prototype-assembly--hardware-integration)
6. [Blynk IoT Cloud Configuration & Live Dashboard](#6-blynk-iot-cloud-configuration--live-dashboard)
7. [Firmware Logic & Software Stack](#7-firmware-logic--software-stack)
8. [Mathematical Modelling & Physical Derivations](#8-mathematical-modelling--physical-derivations)
9. [Simulation & Experimental Validation](#9-simulation--experimental-validation)
10. [Web Dashboard Architecture & Features](#10-web-dashboard-architecture--features)
11. [Local Setup, GitHub & Vercel Deployment](#11-local-setup-github--vercel-deployment)
12. [Connecting Live ESP32 / Blynk Data to Vercel](#12-connecting-live-esp32--blynk-data-to-vercel)
13. [Advantages, Limitations & Future Scope](#13-advantages-limitations--future-scope)
14. [References](#14-references)

---

## 1. Project Metadata & Credits

* **Project Title:** IoT-Enabled Real-Time Weather and Environmental Monitoring System
* **Team Members:**
  * Sneha Maity
  * Sonakshi Saha
  * Tanish Ram
* **Project Supervisor:** Prof. (Dr.) Sheli Sinha Chaudhuri
* **Academic Affiliation:** Netaji Subhash Engineering College (NSEC) & Jadavpur University (Embedded System & IoT)

---

## 2. Abstract & Problem Statement

### 2.1 Background & Motivation

Accurate, continuous monitoring of localized microclimates is critical for smart agriculture, urban environmental management, laboratories, and residential automation. Conventional meteorological instruments are typically expensive, bulky, rely on separate standalone gauges, and lack continuous remote telemetry—forcing reliance on distant regional weather stations that fail to capture hyper-local environmental variations.

### 2.2 Proposed Solution & Core Objectives

This project consolidates five environmental measurements onto a single, low-cost (**₹760.00**) **ESP32** edge node with built-in Wi-Fi:

1. Acquire real-time ambient **temperature** and **relative humidity** (`DHT11`).
2. Measure **barometric atmospheric pressure** and estimate **altitude** (`BMP280` / `BMP180` via $I^2C$).
3. Monitor **air-quality-related gas responses** via both 12-bit analog voltage and digital threshold triggers (`MQ135`).
4. Detect **rainfall or surface moisture presence** (`Rain Sensor Module`).
5. Process and validate raw sensor signals locally on the ESP32 before streaming telemetry over Wi-Fi to the **Blynk IoT Cloud** and this companion web dashboard.

---

## 3. System Architecture & Data Pipeline

The system is organized into four modular layers: **Sensing**, **Edge Processing**, **Wireless Communication**, and **Cloud/Web Visualization**.

```
┌──────────────────────────────────────────────────────────────────────┐
│ 1. PHYSICAL ENVIRONMENT                                              │
│    Temperature · Humidity · Atmospheric Pressure · Air Quality · Rain│
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│ 2. SENSING UNIT (3.3V Regulated Rail)                                │
│    ├── DHT11 (Digital Single-Wire) ──► GPIO 4                        │
│    ├── BMP280 (I²C Bus)            ──► SDA: GPIO 21 | SCL: GPIO 22   │
│    ├── MQ135 Gas Sensor            ──► AO: GPIO 35  | DO: GPIO 26    │
│    └── Rain Sensor Module          ──► DO: GPIO 27                   │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│ 3. PROCESSING & COMMUNICATION UNIT (ESP32-WROOM-32)                  │
│    ├── Periodic sensor polling & sanity validation                   │
│    ├── 12-bit ADC quantization (0–4095) & status thresholding        │
│    └── Integrated 2.4 GHz Wi-Fi (IEEE 802.11 b/g/n)                  │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│ 4. CLOUD & USER DASHBOARD (Blynk Cloud + Vercel Web App)             │
│    ├── Real-time gauges, binary status indicators & context alerts   │
│    └── Derived physics calculations (ADC Voltage & Altitude)         │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 4. Hardware Specifications, Gallery & Pin Mapping

### 4.1 Individual Sensor Modules

| Temperature & Humidity (`DHT11`) | Barometric Pressure (`BMP280`) | Air Quality Gas Sensor (`MQ135`) |
| :---: | :---: | :---: |
| ![DHT11 Sensor Module](assets/temp.jpg) | ![BMP280 Pressure Sensor](assets/pressure.jpg) | ![MQ135 Air Quality Sensor](assets/aqi.jpg) |
| Digital single-wire output (`GPIO 4`) | $I^2C$ interface (`SDA: 21`, `SCL: 22`) | Analog & digital gas sensing (`GPIO 35 / 26`) |

### 4.2 ESP32 DevKit V1 Pin Configuration

| Sensor Module | Measured Parameter | Module Pin | ESP32 Pin | Interface / Protocol |
| :--- | :--- | :--- | :--- | :--- |
| **DHT11** | Temperature & Humidity | `DATA` | `GPIO 4` | Single-wire digital |
| **DHT11** | Power / Ground | `VCC` / `GND` | `3.3V` / `GND` | DC Power |
| **BMP280 / BMP180** | Barometric Pressure | `SDA` | `GPIO 21` | $I^2C$ Data |
| **BMP280 / BMP180** | Barometric Pressure | `SCL` | `GPIO 22` | $I^2C$ Clock |
| **BMP280 / BMP180** | Power / Ground | `VCC` / `GND` | `3.3V` / `GND` | DC Power |
| **MQ135** | Air Quality (Analog) | `AO` | `GPIO 35` | 12-bit ADC Input (`ADC1_CH7`) |
| **MQ135** | Gas Threshold (Digital) | `DO` | `GPIO 26` | Digital GPIO Input |
| **Rain Sensor** | Rain / Water Presence | `DO` | `GPIO 27` | Digital Comparator Input |

### 4.3 Bill of Materials (BOM)

| Sl. No. | Component | Primary Function | Unit Cost (₹) |
| :--- | :--- | :--- | :--- |
| 1 | **ESP32 DevKit V1** | Central microcontroller & built-in Wi-Fi transceiver | 300.00 |
| 2 | **DHT11 Sensor** | Ambient temperature ($0\text{–}50^\circ\text{C}$) & relative humidity ($20\text{–}90\%$) | 60.00 |
| 3 | **BMP180 / BMP280** | High-precision barometric pressure sensor ($300\text{–}1100\text{ hPa}$) | 100.00 |
| 4 | **MQ135 Sensor** | Air-quality gas sensitivity ($\text{NH}_3, \text{NO}_x$, alcohol, benzene, smoke, $\text{CO}_2$) | 80.00 |
| 5 | **Rain Sensor Module** | Conductive raindrop board with LM393 comparator | 50.00 |
| 6 | **Breadboard & Jumpers** | Solderless circuit prototyping & interconnects | 120.00 |
| 7 | **USB Power Supply** | $5\text{V}$ DC regulated power via Micro-USB | 50.00 |
| | **Total Prototype Cost** | | **₹760.00** |

---

## 5. Prototype Assembly & Hardware Integration

### 5.1 Complete Integrated Hardware Setup

![Complete Integrated ESP32 Weather Monitoring Circuit](assets/circuit_complete.png)
*Full multi-sensor breadboard integration showing the ESP32 microcontroller wired to the BMP280 barometric sensor (`VCC`, `GND`, `SCL`, `SDA`, `CSB`, `SDO`), DHT11 temperature/humidity module, MQ135 gas sensor, and conductive raindrop detection plate.*

### 5.2 Breadboard Wiring & Powered Testing Stages

| Initial Breadboard Routing (`ESP-WROOM-32`) | Live Powered Multi-Sensor Integration |
| :---: | :---: |
| ![Initial Breadboard Wiring](assets/proto.jpg) | ![Powered Multi-Sensor Prototype](assets/iiiiiiiiii.jpg) |
| Jumper interconnect layout on solderless breadboard | Active USB-powered node with Rain Sensor, DHT11, MQ135 & BMP280 |

---

## 6. Blynk IoT Cloud Configuration & Live Dashboard

### 6.1 Configured Blynk Datastreams (`V0` – `V5`)

![Blynk Cloud Datastreams Configuration](assets/TOOOO.jpg)
*Blynk IoT Cloud datastream mapping: `V0` Temperature ($^\circ\text{C}$), `V1` Humidity ($\%$), `V2` Air Pollution ($\text{AQI}$ raw), `V3` Rain Sensor ($0\text{–}4095$), `V4` Air Pressure ($\text{hPa}$), and `V5` Altitude ($\text{m}$).*

### 6.2 Real-Time Blynk Web Dashboard & Trend Charts

![Blynk Real-Time Weather Monitoring Dashboard](assets/tan.jpg)
*Live Blynk Web Dashboard displaying radial gauges for Temperature (`9 °C`), Humidity (`57%`), Air Pollution (`1,727 AQI`), Rain Sensor (`1,741`), Air Pressure (`1,015 hPa`), and Altitude (`482 m`), alongside dual time-series telemetry charts and an online status LED.*

---

## 7. Firmware Logic & Software Stack

### 7.1 Embedded Development Environment

* **IDE:** Arduino IDE with the **ESP32 Board Support Package** (Espressif Systems).
* **Core Libraries:**
  * `DHT.h` & `Adafruit_Sensor.h` — Digital timing and data parsing for DHT11.
  * `Adafruit_BMP280.h` (or `Adafruit_BMP085.h`) — $I^2C$ register reads and temperature-compensated pressure calculation.
  * `WiFi.h` — Station-mode Wi-Fi connection management.
  * `BlynkSimpleEsp32.h` — Virtual pin synchronization (`V0`–`V5`) with Blynk IoT Cloud.

### 7.2 Execution Control Loop

```
START
  │
  ├─► Initialize Serial Monitor (115200 baud) & GPIO/I²C Peripherals
  ├─► Connect ESP32 to Wi-Fi SSID & Authenticate with Blynk Auth Token
  │
  ▼
┌─► LOOP (Every T seconds):
│     1. Read Temperature (°C) & Humidity (%) from DHT11 (GPIO 4)
│     2. Read Atmospheric Pressure (hPa) from BMP280 (GPIO 21/22)
│     3. Sample 12-bit ADC value (0–4095) from MQ135 AO (GPIO 35)
│     4. Read digital gas alert state from MQ135 DO (GPIO 26)
│     5. Read digital rain state from Rain Sensor DO (GPIO 27)
│     6. Validate readings (filter NaN / out-of-range frames)
│     7. Print formatted diagnostics to Serial Monitor
│     8. Push telemetry payload to Blynk Virtual Pins over Wi-Fi
└─◄ Repeat Cycle
```

---

## 8. Mathematical Modelling & Physical Derivations

The embedded firmware and the web dashboard (`app.js`) apply three core mathematical models to convert raw hardware signals into physical environmental metrics:

### 8.1 12-Bit ADC Analog Voltage Conversion (MQ135)

The ESP32 uses a 12-bit Successive Approximation Register (SAR) ADC, mapping analog input voltages between $0\text{ V}$ and $V_{\text{ref}} = 3.3\text{ V}$ onto integers from $0$ to $4095$ ($2^{12} - 1$):

$$
V_{\text{out}} = \frac{\text{ADC}}{4095} \times V_{\text{ref}}
$$

where:
* $\text{ADC} \in [0, 4095]$ is the raw digital sample on `GPIO 35`.
* $V_{\text{ref}} = 3.3\text{ V}$ is the ESP32 ADC reference voltage.
* $V_{\text{out}}$ is the instantaneous sensor analog output voltage in Volts ($\text{V}$).

### 8.2 Binary Rain Detection Model

The rain sensor module compares the resistance across its exposed nickel traces against a potentiometer threshold using an onboard LM393 comparator:

$$
R = \begin{cases} 1, & \text{Rain / Water Detected} \\ 0, & \text{No Rain Detected} \end{cases}
$$

### 8.3 Barometric Altitude Estimation

Using the international barometric formula, local altitude $h$ above sea level is derived from the BMP280 pressure reading $P$:

$$
h = 44330 \times \left(1 - \left(\frac{P}{P_0}\right)^{\frac{1}{5.255}}\right)
$$

where:
* $h$ is the estimated altitude in meters ($\text{m}$).
* $P$ is the measured atmospheric pressure in hectopascals ($\text{hPa}$).
* $P_0 = 1013.25\text{ hPa}$ is standard mean sea-level atmospheric pressure.

---

## 9. Simulation & Experimental Validation

Before and after hardware breadboard assembly, the system was validated across three benchmark scenarios—all of which are built into the web dashboard's **Telemetry Preset** selector:

| Parameter | Wokwi Simulation | Blynk Baseline Snapshot | Hardware & Serial Test Run |
| :--- | :--- | :--- | :--- |
| **Temperature** | $24.00^\circ\text{C}$ | $25.0^\circ\text{C}$ | $33.10^\circ\text{C}$ (Serial) / $33.2^\circ\text{C}$ (Blynk) |
| **Relative Humidity** | $40.00\%$ | $50.0\%$ | $68.90\%$ (Serial) / $69.1\%$ (Blynk) |
| **Atmospheric Pressure** | $1013.27\text{ hPa}$ | $999.0\text{ hPa}$ ($99.9\text{ kPa}$) | $1008.4\text{ hPa}$ nominal / $90\text{ kPa}$ test run |
| **Air Quality (MQ135 Raw)** | $420\text{ raw}$ | $1455\text{ raw}$ | $290\text{ raw}$ (Serial) / $285\text{ raw}$ (Blynk) |
| **Gas Status** | Normal | Normal | `GAS DETECTED` |
| **Rain Status** | No Rain ($R = 0$) | No Rain ($R = 0$) | `RAIN DETECTED` ($R = 1$) |

> **Simulation Note:** In the Wokwi virtual environment, a `DHT22` was used in place of the `DHT11`, and a rotary potentiometer simulated variable analog rain-sensor resistance.

---

## 10. Web Dashboard Architecture & Features

The repository is structured as a lightweight, dependency-free static web application so that Vercel builds and serves it globally in seconds with zero bundler overhead:

```
esp32-weather-vercel/
├── assets/
│   ├── temp.jpg               # DHT11 sensor module photo
│   ├── pressure.jpg           # BMP280 pressure module photo
│   ├── aqi.jpg                # MQ135 gas sensor module photo
│   ├── proto.jpg              # Initial ESP32 breadboard wiring
│   ├── iiiiiiiiii.jpg         # Powered prototype with rain sensor & LEDs
│   ├── circuit_complete.png   # Close-up integrated BMP280 + full circuit assembly
│   ├── TOOOO.jpg              # Blynk Cloud datastreams table (V0–V5)
│   └── tan.jpg                # Blynk real-time gauges & time-series dashboard
├── index.html                 # Semantic dashboard layout, live telemetry cards, pinout & BOM tables
├── styles.css                 # Responsive CSS Grid UI, alert color tokens, and accessible typography
├── app.js                     # Telemetry presets, live stream simulation engine & physics formulas
├── vercel.json                # Vercel deployment configuration (cleanUrls enabled)
└── README.md                  # Complete technical & deployment documentation
```

### Key Interactive Features

* **Preset Switcher:** Instantly switch between the *Field / Serial Test*, *Wokwi Simulation*, and *Blynk Baseline* datasets recorded in the project report.
* **Live Telemetry Stream:** Simulates continuous 3-second ESP32 polling intervals with realistic sensor micro-fluctuations, complete with a **Pause / Resume Stream** control.
* **Dynamic Derived Readouts:** Automatically recomputes MQ135 ADC voltage ($V_{\text{out}}$), binary rain state ($R$), and barometric altitude ($h$) whenever telemetry updates.
* **Hardware Reference & BOM:** Embedded quick-reference tables for GPIO wiring and component costs directly beneath the live telemetry cards.

---

## 11. Local Setup, GitHub & Vercel Deployment

### 11.1 Run Locally

Because the frontend uses pure HTML, CSS, and ES6 JavaScript, no `npm install` or build step is required:

```bash
# Option 1: Open directly in your browser
open index.html

# Option 2: Serve via lightweight local HTTP server
npx serve .
```

### 11.2 Push to GitHub

Place your image files inside an `assets/` folder in `esp32-weather-vercel/`, initialize Git, and push to GitHub:

```bash
git init
git add .
git commit -m "Initial commit: ESP32 weather monitoring dashboard, hardware gallery, and docs"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main
```

### 11.3 Deploy on Vercel

1. Visit [vercel.com/dashboard](https://vercel.com/dashboard) and sign in with **GitHub**.
2. Click **Add New... → Project** and import `<YOUR_REPO_NAME>`.
3. Confirm the project settings:
   * **Framework Preset:** `Other`
   * **Root Directory:** `./`
   * **Build Command:** *(leave blank)*
   * **Output Directory:** *(leave blank)*
4. Click **Deploy**. Vercel will provision an HTTPS URL (e.g., `https://esp32-weather-vercel.vercel.app`) and automatically redeploy on every `git push` to `main`.

---

## 12. Connecting Live ESP32 / Blynk Data to Vercel

To replace the simulated telemetry stream in `app.js` with live readings from your physical ESP32 via **Blynk Cloud**, add a Vercel Serverless Function at `api/telemetry.js` so your Blynk Auth Token remains hidden on the server:

```javascript
// api/telemetry.js (Vercel Serverless Function)
export default async function handler(req, res) {
  const token = process.env.BLYNK_AUTH_TOKEN;
  const url = `https://blynk.cloud/external/api/get?token=${token}&v0&v1&v2&v3&v4&v5`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    res.status(200).json({
      temp: Number(data.v0),
      humidity: Number(data.v1),
      pressureHpa: Number(data.v4),
      mq135Raw: Number(data.v2),
      rainDetected: Number(data.v3) > 1000,
      gasDetected: Number(data.v2) > 1500
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch Blynk telemetry" });
  }
}
```

Then add `BLYNK_AUTH_TOKEN` in **Vercel Project Settings → Environment Variables** and update `stepTelemetry()` in `app.js` to `fetch('/api/telemetry')`.

---

## 13. Advantages, Limitations & Future Scope

### Advantages
* **Cost-Effective & Compact:** Complete multi-parameter node built for **₹760.00**.
* **Integrated Wireless Stack:** Uses the ESP32's native Wi-Fi without external GSM/LoRa shields.
* **Modular Expandability:** Additional $I^2C$, SPI, or analog sensors can be added without redesigning the core architecture.

### Current Limitations
* `DHT11` has moderate resolution ($\pm 2^\circ\text{C}$, $\pm 5\%\text{ RH}$) compared to industrial hygrometers.
* `MQ135` outputs raw relative resistance/voltage changes and requires clean-air $R_0$ calibration and burn-in to report exact $\text{ppm}$ gas concentrations.
* Cloud synchronization requires continuous local Wi-Fi availability.

### Future Scope
1. **Sensor Upgrades:** Replace `DHT11` with `DHT22` or `BME280` for higher thermal and barometric accuracy.
2. **Local Display & Geotagging:** Add a $0.96\text{"}$ SSD1306 $I^2C$ OLED display for offline field readouts and a NEO-6M GPS module for mobile spatial tagging.
3. **Edge Anomaly Detection & ML:** Implement adaptive multi-parameter correlation and short-term microclimate forecasting on edge/cloud time-series logs.
4. **Solar Autonomy:** Pair the ESP32 deep-sleep modes with a $3.7\text{V}$ LiPo battery and solar charge controller for off-grid deployment.

---

## 14. References

1. P. Megantoro et al., *"IoT-based weather station with air quality measurement using ESP32 for environmental aerial condition study,"* TELKOMNIKA, vol. 19, no. 4, pp. 1316–1325, 2021.
2. M. Fahim et al., *"Modeling and implementation of a low-cost IoT-smart weather monitoring station and air quality assessment based on fuzzy inference model and MQTT protocol,"* Modeling Earth Systems and Environment, vol. 9, no. 4, pp. 4085–4102, 2023.
3. H. H. Qasim et al., *"Enhancing weather monitoring: A comprehensive study utilizing IoT, ESP32, sensor integration, and Blynk platform,"* IEEE ICSIMA, pp. 156–161, 2024.
4. Espressif Systems, *"Analog to Digital Converter (ADC) — ESP32 Programming Guide,"* Espressif Documentation.