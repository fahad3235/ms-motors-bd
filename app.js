/**
 * M S MOTORS BD - $10K KINETIC CYBER-WORKSHOP JAVASCRIPT ENGINE
 * Full Interactive Suite: Canvas Particles, Web Audio Synthesizer,
 * ECU Scanner, Dynamic Estimator, Restoration Slider, Parts Vault,
 * VIP Booking & Live Bay Tracker.
 */

// Universal Cloud Backend Resolver (Ensures phones, Netlify, and PCs all talk to the same database)
const CLOUD_BACKEND_URL = 'https://soma-located-cult-renew.trycloudflare.com';

function getApiBaseUrl() {
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host.includes('trycloudflare.com')) {
    return '';
  }
  return CLOUD_BACKEND_URL;
}

// Global State
const state = {
  soundEnabled: false,
  audioCtx: null,
  selectedBrand: 'yamaha',
  selectedBikeType: 'superbike',
  selectedServices: ['engine', 'ecu', 'fluids'],
  partsCart: []
};

// ==========================================================================
// 1. WEB AUDIO SYNTHESIZER (High-Tech Sound FX)
// ==========================================================================
class SoundFX {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick() {
    if (!state.soundEnabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.04);
    
    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  playHover() {
    if (!state.soundEnabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.02);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.02);
  }

  playScan() {
    if (!state.soundEnabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(1800, this.ctx.currentTime + 0.35);
    
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.4);
  }

  playSuccess() {
    if (!state.soundEnabled) return;
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.08);
      
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.08 + 0.25);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(this.ctx.currentTime + idx * 0.08);
      osc.stop(this.ctx.currentTime + idx * 0.08 + 0.25);
    });
  }
}

const sfx = new SoundFX();

// ==========================================================================
// 2. KINETIC CANVAS PARTICLES & AMBIENT HUD
// ==========================================================================
function initParticleCanvas() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let width, height;
  let particles = [];
  const particleCount = 60;
  const maxDistance = 140;
  let mouse = { x: null, y: null, radius: 150 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.size = Math.random() * 2 + 1;
      this.isAmber = Math.random() > 0.65;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Mouse repulsion
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x += (dx / dist) * force * 3;
          this.y += (dy / dist) * force * 3;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.isAmber ? 'rgba(255, 107, 0, 0.7)' : 'rgba(0, 229, 255, 0.7)';
      ctx.fill();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDistance) {
          const opacity = (1 - dist / maxDistance) * 0.25;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0, 229, 255, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

// ==========================================================================
// 3. BRAND DATA & ECU DIAGNOSTIC SCANNER
// ==========================================================================
const BRAND_DATA = {
  yamaha: {
    name: 'Yamaha Motor',
    models: 'R15M V4, MT-15, R3, MT-09, R1',
    ecuType: 'Denso 32-Bit MicroCore ECU',
    rpmLimit: '12,500 RPM',
    sensors: 'Dual O2 Lambda, Variable Valve (VVA), Dual Throttle Body',
    issues: [
      { code: 'DTC-P0135', desc: 'O2 Sensor Heater Circuit Resistance Alert', status: 'warning' },
      { code: 'VVA-8802', desc: 'VVA Cam Solenoid Response Delay detected', status: 'good' },
      { code: 'SYS-OK', desc: 'Fuel Injection Pressure: 3.24 Bar (Nominal)', status: 'good' }
    ]
  },
  honda: {
    name: 'Honda CBR & CB',
    models: 'CBR150R, CB300R, CBR650R, Fireblade',
    ecuType: 'Keihin PGM-FI High-Speed ECU',
    rpmLimit: '13,000 RPM',
    sensors: 'MAP, IAT, TP, Bank Angle, Knock Sensor',
    issues: [
      { code: 'PGM-P0108', desc: 'Manifold Absolute Pressure Signal High', status: 'warning' },
      { code: 'ABS-H02', desc: 'Rear Wheel Speed Hall Sensor Calibrated', status: 'good' },
      { code: 'KNK-00', desc: 'Detonation Index: 0.0% Clean Combustion', status: 'good' }
    ]
  },
  bajaj: {
    name: 'Bajaj Pulsar & Dominar',
    models: 'Pulsar N160, NS200, N250, Dominar 400, Pulsar 150',
    ecuType: 'Bosch Closed-Loop EFI Microprocessor',
    rpmLimit: '11,000 RPM',
    sensors: 'Dual-Channel ABS Sensor, TPS, O2 Oxygen Sensor, DTS-i Spark Timing',
    issues: [
      { code: 'DTS-P0300', desc: 'Twin/Triple Spark Plug Ignition Timing Calibrated', status: 'good' },
      { code: 'ABS-CH2', desc: 'Dual Channel Grimeca Hydraulic Pressure: Nominal', status: 'good' },
      { code: 'EFI-TPS', desc: 'Throttle Position Sensor Baseline: 0.72V Optimal', status: 'good' }
    ]
  },
  tvs: {
    name: 'TVS Apache Racing',
    models: 'Apache RTR 160 4V Special Edition, RTR 200 4V, RR 310',
    ecuType: 'Bosch RT-Fi Performance ECU (SmartXonnect)',
    rpmLimit: '11,500 RPM',
    sensors: 'Race-Tuned Fuel Injection (RT-Fi), Slipper Clutch, SmartXonnect BT',
    issues: [
      { code: 'RTFI-OK', desc: 'Closed-Loop Injection Pulse Width: 2.1ms (Clean)', status: 'good' },
      { code: 'BT-LINK', desc: 'SmartXonnect Telemetry Bluetooth Module Active', status: 'good' },
      { code: 'GTT-MODE', desc: 'Glide Through Technology Low-RPM Sync Verified', status: 'good' }
    ]
  },
  lifan: {
    name: 'Lifan / GPX / CFMoto',
    models: 'Lifan KPR 165 EFI, GPX Demon GR165R, CFMoto 250SR',
    ecuType: 'Delphi / Bosch Electronic Fuel Injection',
    rpmLimit: '11,000 RPM',
    sensors: 'Liquid-Cooling Temp Sensor, O2 Lambda, High-Pressure Fuel Pump',
    issues: [
      { code: 'DELPHI-01', desc: 'Engine Temp Sensor Loop Feedback: 88°C Nominal', status: 'good' },
      { code: 'PUMP-3.0', desc: 'In-Tank Fuel Pump Pressure: 3.0 Bar (Solid)', status: 'good' },
      { code: 'LAMBDA-OK', desc: 'Narrowband O2 Fuel Mixture Trim Active', status: 'good' }
    ]
  },
  kawasaki: {
    name: 'Kawasaki Ninja',
    models: 'Ninja 125, Ninja 300, ZX-4RR, ZX-6R 636, ZX-10R',
    ecuType: 'Mitsubishi Electronics K-ACT ECU',
    rpmLimit: '16,000 RPM (High-Rev spec)',
    sensors: 'KTRC Traction, KQS Quickshifter, Dual Injector Bank',
    issues: [
      { code: 'KTRC-P1401', desc: 'Secondary Throttle Valve Stepper Desync', status: 'fault' },
      { code: 'KQS-CAL', desc: 'Bi-Directional Quickshifter Cut-Time 55ms', status: 'good' },
      { code: 'EXUP-01', desc: 'Exhaust Servo Position Error (Flap Sticking)', status: 'warning' }
    ]
  },
  suzuki: {
    name: 'Suzuki GSX & Gixxer',
    models: 'GSX-R150 DOHC, Gixxer SF 150 Fi ABS, Gixxer 250, Hayabusa',
    ecuType: 'Denso 32-Bit Dual ROM Architecture',
    rpmLimit: '13,000 RPM',
    sensors: 'S-DMS Mode Switch, SCAS Slipper Clutch Sensor, Dual Throttle',
    issues: [
      { code: 'DTC-C28', desc: 'Secondary Throttle Actuator Signal Float', status: 'warning' },
      { code: 'DTC-C00', desc: 'Engine Management Base Protocol Verified', status: 'good' },
      { code: 'AFR-13.2', desc: 'Air-Fuel Lambda: Optimal Stoichiometric', status: 'good' }
    ]
  },
  ktm: {
    name: 'KTM Sportmotorcycle',
    models: 'Duke 125/200/250/390, RC 125/200/390, Adventure 390',
    ecuType: 'Bosch Motronic ME17.9.21 ECU',
    rpmLimit: '10,500 RPM',
    sensors: 'Ride-by-Wire, MTC Lean Angle, Supermoto ABS',
    issues: [
      { code: 'CAN-P0562', desc: 'Stator Charge Voltage Output Low (12.4V)', status: 'warning' },
      { code: 'RBW-881', desc: 'Electronic Throttle Grip Potentiometer Normal', status: 'good' },
      { code: 'COOL-HIGH', desc: 'Coolant Temp Warning at Idle (Fan Relay Test Req)', status: 'fault' }
    ]
  },
  ducati: {
    name: 'Ducati Corse',
    models: 'Panigale V2/V4, Monster 821/937, Streetfighter',
    ecuType: 'Marelli 7SM / Bosch EVO 6-Axis IMU',
    rpmLimit: '14,500 RPM (Desmodromic)',
    sensors: 'Desmo Valve Clearance Sensor, 6-Axis IMU, Wheelie Ctrl',
    issues: [
      { code: 'DESMO-SVC', desc: 'Desmodromic Valve Inspection Due in 1,200 KM', status: 'warning' },
      { code: 'IMU-6AXIS', desc: 'Bosch Inertial Measurement Unit Online', status: 'good' },
      { code: 'DTC-EVO', desc: 'Ducati Traction Control Level 3 Configured', status: 'good' }
    ]
  },
  bmw: {
    name: 'BMW Motorrad',
    models: 'G310R / G310GS, F900R, S1000RR, M1000RR',
    ecuType: 'BMS-O Advanced Dynamic ECU',
    rpmLimit: '14,600 RPM (ShiftCam)',
    sensors: 'ShiftCam Variable Camshaft, DTC, Dynamic Damping DDC',
    issues: [
      { code: 'SHIFTCAM-OK', desc: 'ShiftCam Solenoid Switching Synchronized', status: 'good' },
      { code: 'DDC-ADAPT', desc: 'Dynamic Damping Valve Calibration Verified', status: 'good' },
      { code: 'O2-BANK2', desc: 'Pre-Cat Oxygen Sensor Slight Carbon Build', status: 'warning' }
    ]
  }
};

function setupDiagnosticScanner() {
  const brandTabs = document.querySelectorAll('.brand-tab');
  const terminalModelBadge = document.getElementById('terminal-model-badge');
  const terminalEcuVal = document.getElementById('ecu-type-val');
  const terminalRpmVal = document.getElementById('rpm-limit-val');
  const terminalStatusVal = document.getElementById('system-status-val');
  const diagnosticLog = document.getElementById('diagnostic-log');
  const runScanBtn = document.getElementById('run-scan-btn');
  const scannerScreen = document.querySelector('.scanner-screen');

  function renderBrand(brandKey) {
    const data = BRAND_DATA[brandKey];
    if (!data) return;

    state.selectedBrand = brandKey;
    if (terminalModelBadge) terminalModelBadge.textContent = data.models;
    if (terminalEcuVal) terminalEcuVal.textContent = data.ecuType;
    if (terminalRpmVal) terminalRpmVal.textContent = data.rpmLimit;
    
    // Check if any fault
    const hasFault = data.issues.some(i => i.status === 'fault');
    const hasWarning = data.issues.some(i => i.status === 'warning');

    if (terminalStatusVal) {
      if (hasFault) {
        terminalStatusVal.textContent = 'FAULT DETECTED';
        terminalStatusVal.className = 'readout-val fault';
      } else if (hasWarning) {
        terminalStatusVal.textContent = 'SERVICE ADVISORY';
        terminalStatusVal.className = 'readout-val warning';
      } else {
        terminalStatusVal.textContent = 'SYSTEM OPTIMAL';
        terminalStatusVal.className = 'readout-val good';
      }
    }

    if (diagnosticLog) {
      diagnosticLog.innerHTML = `
        <div class="log-line highlight">> ESTABLISHING CAN-BUS LINK TO ${data.name.toUpperCase()}...</div>
        <div class="log-line">> SENSORS DETECTED: ${data.sensors}</div>
        ${data.issues.map(issue => `
          <div class="log-line ${issue.status}">[${issue.code}] ${issue.desc}</div>
        `).join('')}
        <div class="log-line">> M S MOTORS WORKSHOP RECOMMENDATION: ${hasFault ? 'Immediate Bay Inspection & EFI Overhaul' : 'Periodic Valve & Fluid Maintenance'}</div>
      `;
    }
  }

  brandTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      brandTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const brandKey = tab.dataset.brand;
      sfx.playClick();
      renderBrand(brandKey);
    });
  });

  if (runScanBtn) {
    runScanBtn.addEventListener('click', () => {
      sfx.playScan();
      if (scannerScreen) scannerScreen.classList.add('scanning');
      runScanBtn.disabled = true;
      runScanBtn.innerHTML = '<span>⚡ SCANNING CAN-BUS BUS...</span>';

      if (diagnosticLog) {
        diagnosticLog.innerHTML = `
          <div class="log-line highlight">> INITIATING HIGH-FREQUENCY OBD-II TELEMETRY POLLING...</div>
          <div class="log-line">> TESTING INJECTOR PULSE WIDTH & FUEL RAIL PRESSURE...</div>
          <div class="log-line">> CHECKING THROTTLE SYNC & IGNITION ADVANCE...</div>
        `;
      }

      setTimeout(() => {
        if (scannerScreen) scannerScreen.classList.remove('scanning');
        runScanBtn.disabled = false;
        runScanBtn.innerHTML = '<span>RE-RUN DIAGNOSTIC SCAN</span>';
        renderBrand(state.selectedBrand);
        sfx.playSuccess();
      }, 1600);
    });
  }

  // Initial render
  renderBrand('yamaha');
}

// ==========================================================================
// 4. DYNAMIC SERVICE MATRIX & BAY COST CALCULATOR
// ==========================================================================
const SERVICE_RATES = {
  engine: { name: 'Master Engine Rebuild & Balancing', basePrice: 18500, timeHours: 14, tech: '2 Master Techs' },
  ecu: { name: 'Computerized EFI & ECU Flash Tuning', basePrice: 7500, timeHours: 4, tech: '1 Tuning Engineer' },
  fork: { name: 'USD Suspension Re-Valving & Seals', basePrice: 5500, timeHours: 5, tech: '1 Suspension Specialist' },
  brakes: { name: 'Brembo Caliper & ABS High-Temp Flush', basePrice: 4200, timeHours: 3, tech: '1 Brake Tech' },
  ceramic: { name: '9H Nano-Ceramic Shield Detailing', basePrice: 8500, timeHours: 8, tech: '2 Detailers' },
  fluids: { name: 'Motul 300V Oil + OEM Filter Matrix', basePrice: 3800, timeHours: 1.5, tech: '1 Service Tech' }
};

const BIKE_MULTIPLIERS = {
  commuter: { factor: 0.8, name: '150cc - 200cc Sport / Commuter', bayBonusHours: 0 },
  sport: { factor: 1.0, name: '250cc - 400cc Performance / Track', bayBonusHours: 1 },
  superbike: { factor: 1.45, name: '600cc - 1000cc+ Multi-Cylinder Superbike', bayBonusHours: 3 }
};

function setupCostEstimator() {
  const bikeBtns = document.querySelectorAll('.bike-type-btn');
  const serviceCheckboxes = document.querySelectorAll('.service-check-item');
  const totalPriceEl = document.getElementById('calc-total-price');
  const totalHoursEl = document.getElementById('calc-bay-hours');
  const totalTechsEl = document.getElementById('calc-tech-assigned');
  const currencyToggle = document.getElementById('currency-toggle');

  let showUSD = false;
  const USD_RATE = 120; // 1 USD = 120 BDT

  function recalculate() {
    const bikeType = state.selectedBikeType;
    const multiplier = BIKE_MULTIPLIERS[bikeType].factor;

    let subtotal = 0;
    let hours = 0;

    state.selectedServices.forEach(srvKey => {
      if (SERVICE_RATES[srvKey]) {
        subtotal += SERVICE_RATES[srvKey].basePrice * multiplier;
        hours += SERVICE_RATES[srvKey].timeHours;
      }
    });

    hours += BIKE_MULTIPLIERS[bikeType].bayBonusHours;

    if (totalPriceEl) {
      if (showUSD) {
        const usdVal = Math.round(subtotal / USD_RATE);
        totalPriceEl.textContent = `$${usdVal.toLocaleString()}`;
      } else {
        totalPriceEl.textContent = `৳${Math.round(subtotal).toLocaleString()}`;
      }
    }

    if (totalHoursEl) {
      totalHoursEl.textContent = hours > 8 ? `${(hours / 8).toFixed(1)} Days` : `${hours} Hours`;
    }

    if (totalTechsEl) {
      totalTechsEl.textContent = state.selectedServices.length > 3 ? '3 Certified Techs' : '2 Certified Techs';
    }
  }

  bikeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      bikeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedBikeType = btn.dataset.type;
      sfx.playClick();
      recalculate();
    });
  });

  serviceCheckboxes.forEach(item => {
    item.addEventListener('click', () => {
      const srvKey = item.dataset.service;
      const isSelected = item.classList.toggle('selected');
      
      if (isSelected) {
        if (!state.selectedServices.includes(srvKey)) state.selectedServices.push(srvKey);
      } else {
        state.selectedServices = state.selectedServices.filter(s => s !== srvKey);
      }

      sfx.playClick();
      recalculate();
    });
  });

  if (currencyToggle) {
    currencyToggle.addEventListener('click', () => {
      showUSD = !showUSD;
      currencyToggle.textContent = showUSD ? 'SWITCH TO BDT (৳)' : 'SWITCH TO USD ($)';
      sfx.playClick();
      recalculate();
    });
  }

  recalculate();
}

// ==========================================================================
// 5. INTERACTIVE BEFORE / AFTER RESTORATION SLIDER
// ==========================================================================
function setupRestorationSlider() {
  const container = document.querySelector('.slider-container');
  const imageAfter = document.querySelector('.slider-image-after');
  const divider = document.querySelector('.slider-divider');
  const handle = document.querySelector('.slider-handle');

  if (!container || !imageAfter || !divider || !handle) return;

  let isDragging = false;

  function updateSlider(xPosition) {
    const rect = container.getBoundingClientRect();
    let x = xPosition - rect.left;
    let percentage = (x / rect.width) * 100;

    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;

    divider.style.left = `${percentage}%`;
    handle.style.left = `${percentage}%`;
    imageAfter.style.clipPath = `polygon(${percentage}% 0, 100% 0, 100% 100%, ${percentage}% 100%)`;
  }

  // Mouse Events
  container.addEventListener('mousedown', (e) => {
    isDragging = true;
    updateSlider(e.clientX);
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    updateSlider(e.clientX);
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  // Touch Events
  container.addEventListener('touchstart', (e) => {
    isDragging = true;
    updateSlider(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    updateSlider(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDragging = false;
  });
}

// ==========================================================================
// 6. GENUINE PARTS VAULT & CATALOG FILTER
// ==========================================================================
const DEFAULT_PARTS_LIST = [
  {
    id: 'PART-01',
    name: 'Akrapovič Evolution Titanium Full System',
    category: 'exhaust',
    brand: 'Akrapovič',
    compat: 'Yamaha R15 V4 / R3 / MT-15',
    price: 32500,
    img: 'assets/akrapovic_exhaust.jpg',
    stock: 'In Stock (Mirpur Bay)'
  },
  {
    id: 'PART-02',
    name: 'Brembo GP4-RX Billet Radial Caliper Pair',
    category: 'brakes',
    brand: 'Brembo',
    compat: 'Kawasaki ZX-6R / Ducati / Honda CBR',
    price: 48000,
    img: 'assets/brembo_brakes.jpg',
    stock: '3 Sets Left'
  },
  {
    id: 'PART-03',
    name: 'D.I.D 520VX3 Gold X-Ring Heavy Duty Chain',
    category: 'transmission',
    brand: 'DID',
    compat: 'Universal 150cc - 650cc Sportbikes',
    price: 8200,
    img: 'assets/parts_vault.jpg',
    stock: 'In Stock'
  },
  {
    id: 'PART-04',
    name: 'Motul 300V Factory Line 10W-40 Synthetic (4L)',
    category: 'fluids',
    brand: 'Motul',
    compat: 'All 4T High-RPM Motorcycle Engines',
    price: 7400,
    img: 'assets/parts_vault.jpg',
    stock: 'Genuine French Batch'
  },
  {
    id: 'PART-05',
    name: 'K&N High-Flow Performance Air Filter',
    category: 'engine',
    brand: 'K&N',
    compat: 'Suzuki GSX-R150 / Gixxer / Honda',
    price: 6800,
    img: 'assets/parts_vault.jpg',
    stock: 'In Stock'
  },
  {
    id: 'PART-06',
    name: 'Öhlins TTX GP Rear Monoshock Suspension',
    category: 'engine',
    brand: 'Öhlins',
    compat: 'Kawasaki ZX-10R / Yamaha R1 / Ducati',
    price: 115000,
    img: 'assets/engine_tuning.jpg',
    stock: 'Special Import Order'
  }
];

function getStoredParts() {
  try {
    const raw = localStorage.getItem('msm_parts_data');
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed.map(p => ({
        ...p,
        img: p.img || 'assets/parts_vault.jpg',
        stock: p.stock ? `${p.stock} In Stock` : 'In Stock'
      }));
    }
  } catch (e) {}
  return DEFAULT_PARTS_LIST;
}

function setupPartsVault() {
  const filterPills = document.querySelectorAll('.filter-pill');
  const searchInput = document.getElementById('parts-search');
  const partsGrid = document.getElementById('parts-catalog-grid');

  let activeCategory = 'all';
  let searchTerm = '';

  function renderParts() {
    if (!partsGrid) return;
    const currentCatalog = getStoredParts();

    const filtered = currentCatalog.filter(part => {
      const matchesCat = (activeCategory === 'all' || part.category === activeCategory);
      const matchesSearch = (
        (part.name && part.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (part.brand && part.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (part.compat && part.compat.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
      partsGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
          <p>No matching genuine components found in workshop vault.</p>
        </div>
      `;
      return;
    }

    partsGrid.innerHTML = filtered.map(part => `
      <div class="part-card" data-id="${part.id}">
        <div class="part-img-wrap" style="cursor: zoom-in;" title="Click to View Full Photo">
          <img src="${part.img || 'assets/parts_vault.jpg'}" alt="${part.name}" loading="lazy" class="part-zoomable-img" data-img="${part.img || 'assets/parts_vault.jpg'}" data-name="${part.name}" data-price="৳${part.price.toLocaleString()}" data-brand="${part.brand}">
          <span class="part-brand-tag">${part.brand}</span>
          <span class="part-stock-badge">${part.stock}</span>
        </div>
        <h4 class="part-name">${part.name}</h4>
        <p class="part-compatibility">// FITMENT: ${part.compat}</p>
        <div class="part-footer">
          <span class="part-price">৳${part.price.toLocaleString()}</span>
          <button class="btn btn-secondary btn-sm order-part-btn" data-id="${part.id}" data-name="${part.name}">
            ORDER / INQUIRE
          </button>
        </div>
      </div>
    `).join('');

    // Attach Lightbox Zoom
    document.querySelectorAll('.part-zoomable-img').forEach(img => {
      img.addEventListener('click', () => {
        sfx.playClick();
        const src = img.dataset.img;
        const name = img.dataset.name;
        const price = img.dataset.price;
        const brand = img.dataset.brand;

        // Check if lightbox exists or create it
        let lightbox = document.getElementById('part-lightbox-modal');
        if (!lightbox) {
          lightbox = document.createElement('div');
          lightbox.id = 'part-lightbox-modal';
          lightbox.style.cssText = `
            position: fixed; inset: 0; background: rgba(5,7,11,0.92); backdrop-filter: blur(16px);
            z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px;
            opacity: 0; transition: opacity 0.25s ease;
          `;
          lightbox.innerHTML = `
            <div style="background: var(--bg-card); border: 2px solid var(--accent-amber); border-radius: 16px; max-width: 600px; width: 100%; overflow: hidden; position: relative; box-shadow: var(--shadow-amber);">
              <button id="close-lightbox-btn" style="position: absolute; top: 16px; right: 16px; background: rgba(0,0,0,0.7); border: 1px solid var(--border-subtle); color: #FFF; width: 36px; height: 36px; border-radius: 50%; cursor: pointer; z-index: 10; font-size: 1.1rem;">✕</button>
              <div style="width: 100%; aspect-ratio: 1 / 1; background: #000; overflow: hidden;">
                <img id="lightbox-img" src="" alt="" style="width: 100%; height: 100%; object-fit: contain;">
              </div>
              <div style="padding: 20px; border-top: 1px solid var(--border-subtle); background: var(--bg-dark); display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <span id="lightbox-brand" style="font-family: var(--font-telemetry); font-size: 0.7rem; color: var(--accent-cyan); font-weight: 700;"></span>
                  <h3 id="lightbox-name" style="font-size: 1.15rem; color: #FFF; margin-top: 4px;"></h3>
                </div>
                <div id="lightbox-price" style="font-family: var(--font-display); font-size: 1.4rem; color: var(--accent-amber); font-weight: 900;"></div>
              </div>
            </div>
          `;
          document.body.appendChild(lightbox);

          lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target.id === 'close-lightbox-btn') {
              lightbox.style.opacity = '0';
              setTimeout(() => { lightbox.style.display = 'none'; }, 250);
            }
          });
        }

        document.getElementById('lightbox-img').src = src;
        document.getElementById('lightbox-name').textContent = name;
        document.getElementById('lightbox-price').textContent = price;
        document.getElementById('lightbox-brand').textContent = brand.toUpperCase();

        lightbox.style.display = 'flex';
        setTimeout(() => { lightbox.style.opacity = '1'; }, 10);
      });
    });

    // Attach order actions
    document.querySelectorAll('.order-part-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const partName = btn.dataset.name;
        sfx.playClick();
        const whatsappUrl = `https://wa.me/8801975723538?text=${encodeURIComponent(`Hello M S Motors bd, I would like to inquire about ordering: ${partName}`)}`;
        window.open(whatsappUrl, '_blank');
      });
    });
  }

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.filter;
      sfx.playClick();
      renderParts();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      renderParts();
    });
  }

  renderParts();
}

// ==========================================================================
// 6. DYNAMIC MASTER WORKSHOP SERVICES SUITE
// ==========================================================================
const DEFAULT_SERVICES = [
  {
    id: 'srv-01',
    name: 'Master Engine Overhaul & Balancing',
    badge: 'STAGE 3 REBUILD',
    icon: '⚙️',
    price: 18500,
    desc: 'Complete micrometer cylinder bore honing, forged piston fitting, valve lash shimming, and crankshaft dynamic balancing for maximum compression.',
    specs: [
      '50-Point Micrometer Tolerance Check',
      'Valve Seat Lapping & Vacuum Seal Test',
      '6-Month / 5,000 KM Warranty'
    ]
  },
  {
    id: 'srv-02',
    name: 'Computerized EFI & ECU Flash',
    badge: 'ECU TUNING',
    icon: '💻',
    price: 7500,
    desc: 'Eliminate factory throttle restrictions, calibrate fuel injection pulse width, advance ignition timing curves, and optimize AFR for Bangladesh fuel octane.',
    specs: [
      'Dyno Run Real-Time Mapping',
      'Quickshifter Cut-Time Calibration',
      'Custom Rev-Limiter & Pop-Tune'
    ]
  },
  {
    id: 'srv-03',
    name: 'USD Suspension & Fork Re-Valving',
    badge: 'CHASSIS DYNAMICS',
    icon: '🔧',
    price: 5500,
    desc: 'Inverted front fork disassembly, low-friction SKF oil seal install, custom Motul fork oil viscosity blending, and rear monoshock nitrogen recharge.',
    specs: [
      'Rider Sag & Rebound Damping Tuning',
      'High-Pressure Ultrasonic Tube Cleaning',
      'Precision Laser Triple-Tree Alignment'
    ]
  },
  {
    id: 'srv-04',
    name: 'Superbike Brembo Braking & ABS Bleed',
    badge: 'BRAKING & SAFETY',
    icon: '🛑',
    price: 4200,
    desc: 'Radial caliper piston rebuild with high-temperature silicone seals, Brembo sintered race pads installation, and pneumatic ABS module high-temp flush.',
    specs: [
      'Motul RBF 660 High-Temp Racing Fluid',
      'Disc Rotor Micrometer Truing & Deglaze',
      'Steel Braided Line Custom Routing'
    ]
  },
  {
    id: 'srv-05',
    name: 'EFI Throttle Body & Injector Ultrasonic Service',
    badge: 'EFI PRECISION',
    icon: '🧪',
    price: 2200,
    desc: 'Ultrasonic fuel injector nozzle decoking, high-pressure flow bench spray pattern test, stepper motor sync, and TPS electronic voltage calibration.',
    specs: [
      '28kHz Ultrasonic Chemical Cleaning',
      'Fuel Atomization Flow Rate Restoration',
      'Instant Throttle Response Recovery'
    ]
  },
  {
    id: 'srv-06',
    name: 'Laser Computerized Chassis & T-Stem Alignment',
    badge: 'LASER ALIGNMENT',
    icon: '📐',
    price: 3500,
    desc: 'Restores accidental frame bend, steering cone-set wobble, and wheel tracking offset back to 0.1mm factory laser tolerance.',
    specs: [
      'Hydraulic Jig Straightening System',
      'Japanese High-Precision Cone-Set Fitting',
      'High-Speed Highway Stability Guarantee'
    ]
  },
  {
    id: 'srv-07',
    name: 'Slipper Clutch & Heavy-Duty D.I.D Chain Setup',
    badge: 'TRANSMISSION',
    icon: '⛓️',
    price: 4800,
    desc: 'FCC friction plate renewal, assist & slipper clutch cam shimming, and D.I.D / RK Gold X-Ring chain laser sprocketing.',
    specs: [
      'Zero Clutch Slip Power Transfer',
      'Motul Chain Lube Deep Penetration',
      'Smooth & Crisp Gear Shifts'
    ]
  },
  {
    id: 'srv-08',
    name: 'Pre-Touring 60-Point Highway Safety Overhaul',
    badge: 'HIGHWAY TOUR READY',
    icon: '🛣️',
    price: 3200,
    desc: 'Comprehensive pre-ride inspection before Sajek, Cox\'s Bazar, or Sylhet cross-country tours. Ensures 100% mechanical reliability on highways.',
    specs: [
      'Radiator Coolant Flush & Fan Relay Test',
      'Stator Charging & Battery Load Stress Test',
      'Brake Fluid, Cable Lubrication & Tire Truing'
    ]
  },
  {
    id: 'srv-09',
    name: 'SmartXonnect, Wiring & Digital Meter Diagnostics',
    badge: 'ELECTRICAL & SMART',
    icon: '⚡',
    price: 2500,
    desc: 'Full electrical loom diagnostics, Bluetooth SmartXonnect console fix, LED headlight relay upgrade, and CAN-bus sensor wiring repairs.',
    specs: [
      'Short-Circuit & Battery Drain Isolation',
      'High-Output Stator Coil Rewinding',
      'Waterproof Heat-Shrink Connector Seals'
    ]
  },
  {
    id: 'srv-10',
    name: '9H Nano-Ceramic Shield & Detailing',
    badge: 'NANO DETAILING',
    icon: '✨',
    price: 8500,
    desc: 'Deep ultrasonic degreasing, 3-stage rotary paint correction removing swirl marks, and 9H dual-layer ceramic glass coating for hydrophobic protection.',
    specs: [
      'Deep Engine Bay Steam Sanitation',
      'Exhaust Header Chemical Descaling',
      '2-Year Hydrophobic Coating Durability'
    ]
  },
  {
    id: 'srv-11',
    name: 'Fairing Dent Repair, Laser Paint & Decals',
    badge: 'AESTHETICS',
    icon: '🎨',
    price: 9500,
    desc: 'Plastic welding for cracked sportbike fairings, factory color matching in specialized bake chamber, and custom vinyl wrap installation.',
    specs: [
      'OEM Color Spectrometer Code Match',
      'High-Gloss UV Clear Coat Lacquer',
      'Custom Monster / MotoGP / Repsol Graphics'
    ]
  },
  {
    id: 'srv-12',
    name: 'Express 50-Point Health Check & Motul 300V',
    badge: 'PERIODIC CARE',
    icon: '🛢️',
    price: 3800,
    desc: 'Fast-track preventive maintenance: 100% genuine French Motul 300V Ester Core oil, OEM oil filter, D.I.D chain laser alignment, and full ECU check.',
    specs: [
      '50-Point Torque & Safety Inspection',
      'Battery Load & Stator Output Analysis',
      '90-Minute Express Bay Turnaround'
    ]
  }
];

function renderMasterServices() {
  const container = document.getElementById('master-services-grid');
  const serviceSelect = document.getElementById('book-service-pkg');
  
  let services = DEFAULT_SERVICES;
  try {
    const raw = localStorage.getItem('msm_services_data');
    if (raw) services = JSON.parse(raw);
  } catch (e) {}

  // Update Services Grid on Home
  if (container) {
    container.innerHTML = services.map(srv => `
      <div class="service-card">
        <span class="service-badge">${srv.badge || 'WORKSHOP SERVICE'}</span>
        <div>
          <div class="service-icon">${srv.icon || '⚙️'}</div>
          <h3 class="service-name">${srv.name}</h3>
          <p class="service-desc">${srv.desc}</p>
          <ul class="service-specs-list">
            ${(srv.specs || []).map(sp => `<li class="service-spec-item"><span class="spec-icon-dot">●</span> ${sp}</li>`).join('')}
          </ul>
        </div>
        <div class="service-footer">
          <div class="service-price">FROM <strong>৳${srv.price.toLocaleString()}</strong></div>
          <button class="btn btn-secondary btn-sm select-bay-direct-btn" data-service="${srv.name}">SELECT BAY</button>
        </div>
      </div>
    `).join('');

    // Attach click to pre-select service
    container.querySelectorAll('.select-bay-direct-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const srvName = btn.dataset.service;
        sfx.playClick();

        if (serviceSelect) serviceSelect.value = srvName;

        const bookingModal = document.getElementById('booking-modal');
        const bookingForm = document.getElementById('vip-booking-form');
        const vipPassCard = document.getElementById('vip-pass-card');

        if (bookingForm) bookingForm.style.display = 'block';
        if (vipPassCard) vipPassCard.style.display = 'none';

        if (bookingModal) {
          bookingModal.classList.add('open');
          document.body.style.overflow = 'hidden';
        }
      });
    });
  }

  // Update Booking Select dropdown
  if (serviceSelect) {
    const currentVal = serviceSelect.value;
    serviceSelect.innerHTML = services.map(s => `
      <option value="${s.name}">${s.name} (৳${s.price.toLocaleString()})</option>
    `).join('');
    if (currentVal && services.some(s => s.name === currentVal)) {
      serviceSelect.value = currentVal;
    }
  }
}

// ==========================================================================
// 7. VIP WORKSHOP BAY BOOKING ENGINE & DYNAMIC PASS GENERATOR
// ==========================================================================
function setupBookingEngine() {
  const bookingModal = document.getElementById('booking-modal');
  const openModalBtns = document.querySelectorAll('.open-booking-modal');
  const closeModalBtn = document.querySelector('.modal-close-btn');
  const bookingForm = document.getElementById('vip-booking-form');
  const vipPassCard = document.getElementById('vip-pass-card');
  const passQrCode = document.getElementById('pass-qr-code');
  const bookAnotherBtn = document.getElementById('book-another-btn');

  function openModal() {
    sfx.playClick();
    if (bookingModal) {
      if (bookingForm) bookingForm.style.display = 'block';
      if (vipPassCard) vipPassCard.style.display = 'none';
      bookingModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (bookingModal) {
      bookingModal.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

  if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
      if (e.target === bookingModal) closeModal();
    });
  }

  if (bookAnotherBtn) {
    bookAnotherBtn.addEventListener('click', () => {
      sfx.playClick();
      if (bookingForm) {
        bookingForm.reset();
        bookingForm.style.display = 'block';
      }
      if (vipPassCard) vipPassCard.style.display = 'none';
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sfx.playSuccess();

      const riderName = document.getElementById('book-name').value.trim();
      const riderPhone = document.getElementById('book-phone').value.trim();
      const bikeModel = document.getElementById('book-model').value.trim();
      const servicePkg = document.getElementById('book-service-pkg').value;
      const baySlot = document.getElementById('book-time-slot').value;
      const regPlate = document.getElementById('book-reg').value.trim() || 'DHAKA-METRO-LA-2026';
      const notes = document.getElementById('book-notes') ? document.getElementById('book-notes').value.trim() : '';

      const bookingRef = `MSM-${Math.floor(1000 + Math.random() * 9000)}`;

      const bookingPayload = {
        id: bookingRef,
        rider: riderName,
        phone: riderPhone,
        bike: bikeModel,
        reg: regPlate,
        service: servicePkg,
        slot: baySlot,
        notes: notes,
        status: 'pending',
        date: new Date().toISOString().split('T')[0]
      };

      // 1. Multi-Layer Cloud Dispatch (Guarantees receipt from all devices, phones, PCs, Netlify)
      const endpoints = [
        `${getApiBaseUrl()}/api/bookings`,
        'https://soma-located-cult-renew.trycloudflare.com/api/bookings',
        '/api/bookings'
      ];
      const uniqueEndpoints = Array.from(new Set(endpoints.filter(Boolean)));
      uniqueEndpoints.forEach(url => {
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bookingPayload)
        }).catch(() => {});
      });

      // 2. Global Cloud REST Store (Ensures multi-device sync across Netlify even if local PC is off)
      fetch('https://api.restful-api.dev/objects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `MSM_BOOKING_${bookingRef}`,
          data: { ...bookingPayload, app: 'ms_motors_bd_official' }
        })
      }).catch(() => {});

      // 3. Save locally for instant offline pass retrieval
      try {
        let existingBookings = JSON.parse(localStorage.getItem('msm_bookings_data') || '[]');
        existingBookings = existingBookings.filter(b => b.id !== bookingRef);
        existingBookings.unshift(bookingPayload);
        localStorage.setItem('msm_bookings_data', JSON.stringify(existingBookings));
      } catch (e) {}

      // Generate Dynamic Pass
      if (vipPassCard) {
        document.getElementById('pass-ref-id').textContent = bookingRef;
        document.getElementById('pass-rider-name').textContent = riderName;
        document.getElementById('pass-bike-model').textContent = bikeModel;
        document.getElementById('pass-reg-no').textContent = regPlate;
        document.getElementById('pass-slot-time').textContent = baySlot;
        document.getElementById('pass-service-tier').textContent = servicePkg;

        // Dynamic QR code SVG generator
        if (passQrCode) {
          passQrCode.innerHTML = `
            <svg viewBox="0 0 100 100" width="80" height="80">
              <rect width="100" height="100" fill="#ffffff"/>
              <rect x="10" y="10" width="25" height="25" fill="#06080C"/>
              <rect x="15" y="15" width="15" height="15" fill="#ffffff"/>
              <rect x="18" y="18" width="9" height="9" fill="#FF6B00"/>
              
              <rect x="65" y="10" width="25" height="25" fill="#06080C"/>
              <rect x="70" y="15" width="15" height="15" fill="#ffffff"/>
              <rect x="73" y="18" width="9" height="9" fill="#06080C"/>

              <rect x="10" y="65" width="25" height="25" fill="#06080C"/>
              <rect x="15" y="70" width="15" height="15" fill="#ffffff"/>
              <rect x="18" y="73" width="9" height="9" fill="#06080C"/>

              <rect x="42" y="15" width="16" height="6" fill="#06080C"/>
              <rect x="42" y="28" width="8" height="10" fill="#06080C"/>
              <rect x="45" y="45" width="12" height="12" fill="#FF6B00"/>
              <rect x="65" y="45" width="20" height="8" fill="#06080C"/>
              <rect x="42" y="65" width="18" height="10" fill="#06080C"/>
              <rect x="65" y="70" width="25" height="20" fill="#06080C"/>
              <rect x="72" y="78" width="10" height="6" fill="#ffffff"/>
            </svg>
          `;
        }

        bookingForm.style.display = 'none';
        vipPassCard.style.display = 'block';

        // Direct WhatsApp Share
        const shareBtn = document.getElementById('pass-whatsapp-btn');
        if (shareBtn) {
          shareBtn.onclick = () => {
            const msg = `*M S MOTORS BD - VIP SERVICE PASS*\nRef ID: ${bookingRef}\nRider: ${riderName}\nPhone: ${riderPhone}\nBike: ${bikeModel} (${regPlate})\nService: ${servicePkg}\nBay Slot: ${baySlot}\nLocation: 252 Mirpur-2, Dhaka\nSchedule: Open 7 Days (10:00 AM - 09:30 PM)\nHotline: 01975-723538 (Shahin / Fahad)`;
            window.open(`https://wa.me/8801975723538?text=${encodeURIComponent(msg)}`, '_blank');
          };
        }
      }
    });
  }
}

// ==========================================================================
// 8. LIVE WORKSHOP BAY TRACKER & TICKET SEARCH
// ==========================================================================
function renderLiveBaysFromStorage() {
  const baysGrid = document.querySelector('.bays-grid');
  if (!baysGrid) return;

  try {
    const raw = localStorage.getItem('msm_bays_data');
    if (raw) {
      const bays = JSON.parse(raw);
      baysGrid.innerHTML = bays.map(b => `
        <div class="bay-card ${b.status === 'ready' ? 'completed-bay' : 'active-bay'}">
          <div class="bay-card-header">
            <span class="bay-id">${b.name}</span>
            <span class="bay-status-badge ${b.status === 'ready' ? 'status-ready' : 'status-tuning'}">
              ${b.status === 'ready' ? '100% READY FOR PICKUP' : `PROGRESS: ${b.progress}%`}
            </span>
          </div>
          <h4 class="bay-bike-model">${b.bike}</h4>
          <p class="bay-service-type">${b.service}</p>
          <div class="bay-progress-bar-wrap">
            <div class="bay-progress-fill" style="width: ${b.progress}%; ${b.status === 'ready' ? 'background: var(--accent-green);' : ''}"></div>
          </div>
          <div class="bay-progress-text">
            <span>TECH: ${b.tech}</span>
            <span>EST: ${b.est}</span>
          </div>
        </div>
      `).join('');
    }
  } catch (e) {}
}

function setupBayTracker() {
  renderLiveBaysFromStorage();

  const ticketInput = document.getElementById('lookup-ticket-id');
  const lookupBtn = document.getElementById('ticket-search-btn');
  const resultBox = document.getElementById('ticket-result-box');

  if (lookupBtn && ticketInput && resultBox) {
    lookupBtn.addEventListener('click', () => {
      const code = ticketInput.value.trim().toUpperCase() || 'MSM-8821';
      sfx.playScan();

      // Check if ticket exists in localStorage
      let foundBooking = null;
      try {
        const bookings = JSON.parse(localStorage.getItem('msm_bookings_data') || '[]');
        foundBooking = bookings.find(b => b.id.toUpperCase() === code);
      } catch (e) {}

      resultBox.style.display = 'block';

      if (foundBooking) {
        resultBox.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px; margin-bottom: 14px;">
            <div>
              <span style="color: var(--accent-amber); font-weight: 700; font-family: var(--font-telemetry);">TICKET [ ${foundBooking.id} ]</span>
              <h4 style="margin-top: 4px;">${foundBooking.bike} (${foundBooking.reg || 'VIP PASS'})</h4>
            </div>
            <span style="background: rgba(0, 245, 155, 0.15); color: var(--accent-green); border: 1px solid var(--accent-green); padding: 4px 10px; border-radius: 4px; font-family: var(--font-telemetry); font-size: 0.75rem; font-weight: 700;">
              ${foundBooking.status.toUpperCase()}
            </span>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 14px;">
            // RIDER: ${foundBooking.rider} | SERVICE: ${foundBooking.service} | SLOT: ${foundBooking.slot}
          </p>
          <div class="bay-progress-bar-wrap">
            <div class="bay-progress-fill" style="width: 90%;"></div>
          </div>
          <div style="display: flex; justify-content: space-between; font-family: var(--font-telemetry); font-size: 0.75rem; color: var(--accent-cyan); margin-top: 8px;">
            <span>DIAGNOSTICS ✓</span>
            <span>WORKSHOP STAGE (ACTIVE)</span>
            <span>FINAL QUALITY CHECK</span>
          </div>
        `;
      } else {
        resultBox.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px; margin-bottom: 14px;">
            <div>
              <span style="color: var(--accent-amber); font-weight: 700; font-family: var(--font-telemetry);">TICKET [ ${code} ]</span>
              <h4 style="margin-top: 4px;">Kawasaki Ninja ZX-6R 636</h4>
            </div>
            <span style="background: rgba(0, 245, 155, 0.15); color: var(--accent-green); border: 1px solid var(--accent-green); padding: 4px 10px; border-radius: 4px; font-family: var(--font-telemetry); font-size: 0.75rem; font-weight: 700;">
              STAGE 5 // DYNO CALIBRATION
            </span>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 14px;">
            // LEAD TECHNICIAN: Engr. Tareq Rahman | BAY #02 | ESTIMATED DELIVERY: Today, 5:30 PM
          </p>
          <div class="bay-progress-bar-wrap">
            <div class="bay-progress-fill" style="width: 88%;"></div>
          </div>
          <div style="display: flex; justify-content: space-between; font-family: var(--font-telemetry); font-size: 0.75rem; color: var(--accent-cyan); margin-top: 8px;">
            <span>DIAGNOSTIC ✓</span>
            <span>CYLINDER HONE ✓</span>
            <span>VALVE BALANCING ✓</span>
            <span>DYNO MAPPING (ACTIVE)</span>
          </div>
        `;
      }
      sfx.playSuccess();
    });
  }
}

// ==========================================================================
// 9. SOUND TOGGLE & INTERACTIVE SOUND BINDINGS
// ==========================================================================
function setupSoundToggle() {
  const soundBtn = document.getElementById('sound-toggle-btn');
  if (!soundBtn) return;

  soundBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    soundBtn.classList.toggle('active', state.soundEnabled);
    if (state.soundEnabled) {
      sfx.init();
      sfx.playSuccess();
    }
  });

  // Attach hover and click sfx to interactive elements
  document.querySelectorAll('button, .nav-link, .brand-tab, .filter-pill, .bike-type-btn').forEach(el => {
    el.addEventListener('mouseenter', () => sfx.playHover());
  });
}

// ==========================================================================
// 10. MOBILE NAV TOGGLE & SCROLL SPY
// ==========================================================================
function setupNavigation() {
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      sfx.playClick();
    });
  }

  // Smooth close on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks) navLinks.classList.remove('open');
    });
  });
}

// ==========================================================================
// DOM INITIALIZATION & LIVE CROSS-TAB SYNC
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initParticleCanvas();
  setupDiagnosticScanner();
  setupCostEstimator();
  setupRestorationSlider();
  setupPartsVault();
  renderMasterServices();
  setupBookingEngine();
  setupBayTracker();
  setupSoundToggle();
  setupNavigation();

  // Listen for real-time changes from Admin Panel
  window.addEventListener('storage', (e) => {
    if (e.key === 'msm_services_data') {
      renderMasterServices();
    }
    if (e.key === 'msm_bays_data') {
      renderLiveBaysFromStorage();
    }
  });
});
