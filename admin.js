/**
 * M S MOTORS BD - ADMIN COMMAND CENTER ENGINE 2.0
 * Handles Live Bay Control, Bookings & VIP Passes Management,
 * Master Workshop Services Suite CRUD, Parts Vault Inventory,
 * and Universal Real-Time Multi-Device Cloud Sync.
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

const STORAGE_KEYS = {
  BAYS: 'msm_bays_data',
  BOOKINGS: 'msm_bookings_data',
  PARTS: 'msm_parts_data',
  SERVICES: 'msm_services_data',
  AUTH: 'msm_admin_authenticated'
};

// Default Initial Bays
const DEFAULT_BAYS = [
  { id: 1, name: 'BAY #01 // TUNING DOCK', bike: 'Yamaha YZF-R15M V4', service: 'CAN-Bus ECU Remap + Quickshifter Cal', status: 'tuning', progress: 78, tech: 'Engr. Tareq Rahman', est: '3:30 PM' },
  { id: 2, name: 'BAY #02 // OVERHAUL DOCK', bike: 'Kawasaki Ninja ZX-6R 636', service: 'Full Master Engine Rebuild & Shimming', status: 'tuning', progress: 88, tech: 'Master Tech Kamal', est: '5:00 PM' },
  { id: 3, name: 'BAY #03 // SUSPENSION DOCK', bike: 'KTM RC 390 2024', service: 'WP APEX USD Fork Re-valving & Seals', status: 'ready', progress: 100, tech: 'Tech Farhan', est: 'Ready' },
  { id: 4, name: 'BAY #04 // DETAILING DOCK', bike: 'Honda CBR650R Inline-4', service: '9H Dual-Layer Nano Ceramic Coat', status: 'tuning', progress: 45, tech: 'Detailer Imran', est: 'Tomorrow 11 AM' },
  { id: 5, name: 'BAY #05 // DIAGNOSTICS DOCK', bike: 'Ducati Monster 821', service: 'Desmodromic Valve Clearance Check', status: 'tuning', progress: 62, tech: 'Engr. Tareq Rahman', est: '6:30 PM' },
  { id: 6, name: 'BAY #06 // EXPRESS FLUIDS', bike: 'Suzuki GSX-R150 DOHC', service: 'Motul 300V Oil Matrix + DID Chain Setup', status: 'tuning', progress: 92, tech: 'Tech Sohel', est: '20 Mins' }
];

// Default Initial Bookings
const DEFAULT_BOOKINGS = [
  { id: 'MSM-8821', rider: 'Tanvir Hossain', phone: '01711223344', bike: 'Kawasaki Ninja ZX-6R', reg: 'DHAKA-METRO-LA-8821', service: 'Master Engine Overhaul & Balancing', slot: 'Morning Slot (10:00 AM - 01:30 PM)', status: 'confirmed', date: '2026-08-17' },
  { id: 'MSM-9042', rider: 'Shakib Al Hasan', phone: '01899887766', bike: 'Yamaha YZF-R15M V4', reg: 'DHAKA-METRO-LA-2026', service: 'Computerized EFI & ECU Flash', slot: 'Afternoon Slot (02:30 PM - 06:00 PM)', status: 'confirmed', date: '2026-08-17' },
  { id: 'MSM-7719', rider: 'Arif Chowdhury', phone: '01922334455', bike: 'Ducati Monster 821', reg: 'DHAKA-METRO-KHA-7719', service: '9H Nano-Ceramic Shield & Detailing', slot: 'Morning Slot (10:00 AM - 01:30 PM)', status: 'pending', date: '2026-08-18' },
  { id: 'MSM-6501', rider: 'Mahmudul Hasan', phone: '01655443322', bike: 'KTM RC 390', reg: 'DHAKA-METRO-GA-6501', service: 'USD Suspension & Fork Re-Valving', slot: 'Evening Slot (06:30 PM - 09:30 PM)', status: 'completed', date: '2026-08-16' },
  { id: 'MSM-3190', rider: 'Nafis Ahmed', phone: '01975723538', bike: 'Bajaj Pulsar N160 Dual ABS', reg: 'DHAKA-METRO-HA-3190', service: 'EFI Throttle Body & Injector Ultrasonic Service', slot: 'Morning Slot (10:00 AM - 01:30 PM)', status: 'pending', date: '2026-08-17' }
];

// Default Initial Parts
const DEFAULT_PARTS = [
  { id: 'PART-01', name: 'Akrapovič Evolution Titanium Full System', category: 'exhaust', brand: 'Akrapovič', compat: 'Yamaha R15 V4 / R3 / MT-15', price: 32500, stock: 4, img: 'assets/akrapovic_exhaust.jpg', status: 'in-stock' },
  { id: 'PART-02', name: 'Brembo GP4-RX Billet Radial Caliper Pair', category: 'brakes', brand: 'Brembo', compat: 'Kawasaki ZX-6R / Ducati / Honda CBR', price: 48000, stock: 3, img: 'assets/brembo_brakes.jpg', status: 'in-stock' },
  { id: 'PART-03', name: 'D.I.D 520VX3 Gold X-Ring Heavy Duty Chain', category: 'transmission', brand: 'DID', compat: 'Universal 150cc - 650cc Sportbikes', price: 8200, stock: 12, img: 'assets/parts_vault.jpg', status: 'in-stock' },
  { id: 'PART-04', name: 'Motul 300V Factory Line 10W-40 Synthetic (4L)', category: 'fluids', brand: 'Motul', compat: 'All 4T High-RPM Motorcycle Engines', price: 7400, stock: 25, img: 'assets/parts_vault.jpg', status: 'in-stock' },
  { id: 'PART-05', name: 'K&N High-Flow Performance Air Filter', category: 'engine', brand: 'K&N', compat: 'Suzuki GSX-R150 / Gixxer / Honda', price: 6800, stock: 8, img: 'assets/parts_vault.jpg', status: 'in-stock' },
  { id: 'PART-06', name: 'Öhlins TTX GP Rear Monoshock Suspension', category: 'engine', brand: 'Öhlins', compat: 'Kawasaki ZX-10R / Yamaha R1 / Ducati', price: 115000, stock: 1, img: 'assets/engine_tuning.jpg', status: 'low-stock' }
];

// Default Master Workshop Services (12 Suites)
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

// Data Store Manager (Hybrid Cloud REST API + LocalStorage)
class DataStore {
  static get(key, defaultValue) {
    const raw = localStorage.getItem(key);
    if (!raw) {
      this.set(key, defaultValue);
      return defaultValue;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return defaultValue;
    }
  }

  static set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

// Global Admin State
let baysData = DataStore.get(STORAGE_KEYS.BAYS, DEFAULT_BAYS);
let bookingsData = DataStore.get(STORAGE_KEYS.BOOKINGS, DEFAULT_BOOKINGS);
let partsData = DataStore.get(STORAGE_KEYS.PARTS, DEFAULT_PARTS);
let servicesData = DataStore.get(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);

let currentBookingFilter = 'all';
let currentBookingSearch = '';
let lastKnownBookingsCount = bookingsData.length;

function showToast(message) {
  const toast = document.getElementById('admin-toast');
  if (!toast) return;
  toast.textContent = `⚡ ${message}`;
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 3500);
}

function updateHeaderStats() {
  const activeBaysEl = document.getElementById('stats-active-bays');
  const totalBookingsEl = document.getElementById('stats-total-bookings');
  const totalServicesEl = document.getElementById('stats-total-services');
  const totalPartsEl = document.getElementById('stats-total-parts');
  const servicesCountBadge = document.getElementById('services-count-badge');
  const bookingsCountBadge = document.getElementById('bookings-count-badge');

  const activeBaysCount = baysData.filter(b => b.status !== 'ready').length;
  if (activeBaysEl) activeBaysEl.textContent = `${activeBaysCount} / ${baysData.length} BAYS`;
  if (totalBookingsEl) totalBookingsEl.textContent = `${bookingsData.length} PASSES`;
  if (totalServicesEl) totalServicesEl.textContent = `${servicesData.length} SERVICES`;
  if (totalPartsEl) totalPartsEl.textContent = `${partsData.length} ITEMS`;

  if (servicesCountBadge) servicesCountBadge.textContent = servicesData.length;
  if (bookingsCountBadge) bookingsCountBadge.textContent = bookingsData.length;
}

// ==========================================================================
// 1. AUTHENTICATION / LOGIN GATEWAY (RESTRICTED ACCESS)
// ==========================================================================
const AUTHORIZED_ACCOUNTS = {
  'shahinmollah': {
    name: 'Shahin Mollah',
    role: 'Chief Administrator',
    avatar: 'SM'
  },
  'fahad': {
    name: 'Fahad',
    role: 'Operations Director',
    avatar: 'FH'
  }
};

const MASTER_ADMIN_PASSWORD = 'Fahad1203';

function updateSidebarUserProfile() {
  const currentUser = sessionStorage.getItem('msm_current_user') || 'shahinmollah';
  const profile = AUTHORIZED_ACCOUNTS[currentUser] || AUTHORIZED_ACCOUNTS['shahinmollah'];
  
  const avatarEl = document.querySelector('.user-avatar');
  const nameEl = document.querySelector('.user-name');
  const roleEl = document.querySelector('.user-status');

  if (avatarEl) avatarEl.textContent = profile.avatar;
  if (nameEl) nameEl.textContent = profile.name;
  if (roleEl) roleEl.textContent = `● ${profile.role}`;
}

function setupAuth() {
  const loginScreen = document.getElementById('login-screen');
  const loginForm = document.getElementById('admin-login-form');
  const logoutBtn = document.getElementById('logout-btn');
  const errorMsg = document.getElementById('login-error-msg');

  const isAuth = sessionStorage.getItem(STORAGE_KEYS.AUTH) === 'true';

  if (isAuth && loginScreen) {
    loginScreen.style.display = 'none';
    updateSidebarUserProfile();
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('login-user').value.trim().toLowerCase();
      const pass = document.getElementById('login-pass').value.trim();

      if (AUTHORIZED_ACCOUNTS[user] && pass === MASTER_ADMIN_PASSWORD) {
        if (errorMsg) errorMsg.style.display = 'none';
        sessionStorage.setItem(STORAGE_KEYS.AUTH, 'true');
        sessionStorage.setItem('msm_current_user', user);
        
        updateSidebarUserProfile();
        loginScreen.style.display = 'none';
        
        const account = AUTHORIZED_ACCOUNTS[user];
        showToast(`ACCESS GRANTED. Welcome, ${account.name}! (${account.role})`);
      } else {
        if (errorMsg) {
          errorMsg.style.display = 'block';
          errorMsg.textContent = '⛔ ACCESS DENIED: Invalid Username or Password!';
        }
        showToast('⛔ ACCESS DENIED: Invalid Credentials.');
        const passInput = document.getElementById('login-pass');
        if (passInput) {
          passInput.value = '';
          passInput.focus();
        }
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      sessionStorage.removeItem(STORAGE_KEYS.AUTH);
      sessionStorage.removeItem('msm_current_user');
      if (loginScreen) {
        loginScreen.style.display = 'flex';
        if (errorMsg) errorMsg.style.display = 'none';
      }
    });
  }
}

// ==========================================================================
// 2. TAB ROUTING & NAVIGATION
// ==========================================================================
function setupTabs() {
  const navBtns = document.querySelectorAll('.nav-item-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const titleEl = document.getElementById('current-tab-title');

  const titles = {
    bays: 'Workshop Bays Controller',
    bookings: 'Bookings & VIP Passes Dispatcher',
    parts: 'Genuine Parts Vault Stock',
    services: 'Master Workshop Services Suite',
    analytics: 'Operations Analytics & Backup'
  };

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      
      navBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(`tab-${tab}`);
      if (targetPane) targetPane.classList.add('active');

      if (titleEl && titles[tab]) titleEl.textContent = titles[tab];

      if (tab === 'bookings') syncBookingsFromServer(false);
      if (tab === 'services') renderServicesTable();
      if (tab === 'parts') renderPartsManager();
      if (tab === 'bays') renderBaysController();
    });
  });
}

// ==========================================================================
// 3. WORKSHOP BAYS CONTROLLER
// ==========================================================================
function renderBaysController() {
  const container = document.getElementById('bays-admin-container');
  if (!container) return;

  baysData = DataStore.get(STORAGE_KEYS.BAYS, DEFAULT_BAYS);
  updateHeaderStats();

  container.innerHTML = baysData.map(bay => `
    <div class="bay-admin-card">
      <div class="bay-header">
        <div>
          <span class="bay-title">${bay.name}</span>
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">Assigned Tech: ${bay.tech}</p>
        </div>
        <select class="form-select bay-status-select" data-id="${bay.id}" style="width: auto; padding: 4px 10px; font-size: 0.75rem;">
          <option value="tuning" ${bay.status === 'tuning' ? 'selected' : ''}>⚙️ IN PROGRESS</option>
          <option value="ready" ${bay.status === 'ready' ? 'selected' : ''}>✅ READY FOR PICKUP</option>
          <option value="diagnostic" ${bay.status === 'diagnostic' ? 'selected' : ''}>💻 DIAGNOSTIC</option>
        </select>
      </div>

      <div style="margin: 14px 0;">
        <div class="form-group">
          <label class="form-label" style="font-size: 0.7rem;">Motorcycle on Lift</label>
          <input type="text" class="form-input bay-bike-input" data-id="${bay.id}" value="${bay.bike}">
        </div>
        <div class="form-group" style="margin-top: 8px;">
          <label class="form-label" style="font-size: 0.7rem;">Primary Service Procedure</label>
          <input type="text" class="form-input bay-service-input" data-id="${bay.id}" value="${bay.service}">
        </div>
      </div>

      <div class="bay-progress-control">
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; font-family: var(--font-telemetry); margin-bottom: 4px;">
          <span>PROGRESS</span>
          <span id="prog-val-${bay.id}" style="color: var(--accent-cyan); font-weight: 700;">${bay.progress}%</span>
        </div>
        <input type="range" class="range-slider bay-progress-slider" data-id="${bay.id}" min="0" max="100" value="${bay.progress}">
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px;">
        <div class="form-group">
          <label class="form-label" style="font-size: 0.68rem;">Lead Engineer</label>
          <input type="text" class="form-input bay-tech-input" data-id="${bay.id}" value="${bay.tech}">
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 0.68rem;">Est. Delivery</label>
          <input type="text" class="form-input bay-est-input" data-id="${bay.id}" value="${bay.est}">
        </div>
      </div>
    </div>
  `).join('');

  // Event Listeners
  container.querySelectorAll('.bay-status-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const id = parseInt(e.target.dataset.id);
      const bay = baysData.find(b => b.id === id);
      if (bay) {
        bay.status = e.target.value;
        if (bay.status === 'ready') bay.progress = 100;
        DataStore.set(STORAGE_KEYS.BAYS, baysData);
        syncBaysToServer();
        renderBaysController();
        updateHeaderStats();
        showToast(`Bay #${id} status updated to: ${bay.status.toUpperCase()}`);
      }
    });
  });

  container.querySelectorAll('.bay-progress-slider').forEach(slider => {
    slider.addEventListener('input', (e) => {
      const id = parseInt(e.target.dataset.id);
      const val = parseInt(e.target.value);
      const label = document.getElementById(`prog-val-${id}`);
      if (label) label.textContent = `${val}%`;

      const bay = baysData.find(b => b.id === id);
      if (bay) {
        bay.progress = val;
        if (val === 100) bay.status = 'ready';
        DataStore.set(STORAGE_KEYS.BAYS, baysData);
      }
    });
    slider.addEventListener('change', () => {
      syncBaysToServer();
    });
  });

  container.querySelectorAll('.bay-bike-input, .bay-service-input, .bay-tech-input, .bay-est-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const id = parseInt(e.target.dataset.id);
      const bay = baysData.find(b => b.id === id);
      if (bay) {
        if (input.classList.contains('bay-bike-input')) bay.bike = input.value;
        if (input.classList.contains('bay-service-input')) bay.service = input.value;
        if (input.classList.contains('bay-tech-input')) bay.tech = input.value;
        if (input.classList.contains('bay-est-input')) bay.est = input.value;
        DataStore.set(STORAGE_KEYS.BAYS, baysData);
        syncBaysToServer();
        showToast(`Bay #${id} details saved.`);
      }
    });
  });
}

function syncBaysToServer() {
  const apiUrl = `${getApiBaseUrl()}/api/bays`;
  fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(baysData)
  }).catch(() => {});
}

// ==========================================================================
// 4. BOOKINGS & VIP RESERVATIONS MANAGER (MULTI-LAYER CLOUD SYNC)
// ==========================================================================
async function syncBookingsFromServer(quiet = false) {
  const badge = document.getElementById('cloud-sync-status-badge');
  const badgeText = document.getElementById('cloud-sync-text');
  
  let mergedBookings = [...bookingsData];
  let fetchSuccess = false;

  // 1. Fetch from Local / Tunnel / Netlify Serverless API
  const endpoints = [
    `${getApiBaseUrl()}/api/bookings`,
    'https://soma-located-cult-renew.trycloudflare.com/api/bookings',
    '/api/bookings'
  ];
  const uniqueEndpoints = Array.from(new Set(endpoints.filter(Boolean)));

  for (const url of uniqueEndpoints) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          data.forEach(b => {
            if (!mergedBookings.some(x => x.id === b.id)) {
              mergedBookings.unshift(b);
            }
          });
          fetchSuccess = true;
          break;
        }
      }
    } catch (e) {}
  }

  // 2. Fetch from Global Cloud REST Store (Ensures multi-device sync across Netlify even when local PC is off)
  try {
    const cloudRes = await fetch('https://api.restful-api.dev/objects');
    if (cloudRes.ok) {
      const cloudList = await cloudRes.json();
      if (Array.isArray(cloudList)) {
        cloudList.forEach(item => {
          if (item && item.data && item.data.app === 'ms_motors_bd_official' && item.data.id) {
            const b = item.data;
            if (!mergedBookings.some(x => x.id === b.id)) {
              mergedBookings.unshift(b);
            }
          }
        });
        fetchSuccess = true;
      }
    }
  } catch (e) {}

  if (mergedBookings.length > lastKnownBookingsCount && !quiet) {
    const newest = mergedBookings[0];
    showToast(`🔔 NEW RESERVATION RECEIVED: ${newest.rider} (${newest.bike})!`);
  }
  lastKnownBookingsCount = mergedBookings.length;
  bookingsData = mergedBookings;
  DataStore.set(STORAGE_KEYS.BOOKINGS, mergedBookings);
  renderBookingsTable();

  if (badge && badgeText) {
    if (fetchSuccess) {
      badge.style.background = 'rgba(0, 245, 155, 0.12)';
      badge.style.borderColor = 'var(--accent-green)';
      badgeText.textContent = 'LIVE CLOUD SYNC: 100% ONLINE';
      badgeText.style.color = 'var(--accent-green)';
    } else {
      badge.style.background = 'rgba(255, 170, 0, 0.12)';
      badge.style.borderColor = 'var(--accent-amber)';
      badgeText.textContent = 'LOCAL CACHE ACTIVE';
      badgeText.style.color = 'var(--accent-amber)';
    }
  }
}

function renderBookingsTable() {
  const tableBody = document.getElementById('bookings-table-body');
  if (!tableBody) return;

  // Update Status Filter Counts
  const countAll = bookingsData.length;
  const countPending = bookingsData.filter(b => b.status === 'pending').length;
  const countConfirmed = bookingsData.filter(b => b.status === 'confirmed').length;
  const countCompleted = bookingsData.filter(b => b.status === 'completed').length;
  const countCancelled = bookingsData.filter(b => b.status === 'cancelled').length;

  const elAll = document.getElementById('count-filter-all');
  const elPending = document.getElementById('count-filter-pending');
  const elConfirmed = document.getElementById('count-filter-confirmed');
  const elCompleted = document.getElementById('count-filter-completed');
  const elCancelled = document.getElementById('count-filter-cancelled');

  if (elAll) elAll.textContent = countAll;
  if (elPending) elPending.textContent = countPending;
  if (elConfirmed) elConfirmed.textContent = countConfirmed;
  if (elCompleted) elCompleted.textContent = countCompleted;
  if (elCancelled) elCancelled.textContent = countCancelled;

  updateHeaderStats();

  // Apply Filter & Search
  let filtered = bookingsData;
  if (currentBookingFilter !== 'all') {
    filtered = filtered.filter(b => b.status === currentBookingFilter);
  }

  if (currentBookingSearch) {
    const q = currentBookingSearch.toLowerCase();
    filtered = filtered.filter(b => 
      (b.id && b.id.toLowerCase().includes(q)) ||
      (b.rider && b.rider.toLowerCase().includes(q)) ||
      (b.phone && b.phone.toLowerCase().includes(q)) ||
      (b.bike && b.bike.toLowerCase().includes(q)) ||
      (b.reg && b.reg.toLowerCase().includes(q)) ||
      (b.service && b.service.toLowerCase().includes(q))
    );
  }

  if (filtered.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 32px; color: var(--text-muted);">
          No bookings match the current filter or search criteria.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = filtered.map(b => `
    <tr>
      <td style="font-family: var(--font-telemetry); font-weight: 700; color: var(--accent-amber);">${b.id}</td>
      <td>
        <strong style="color: #FFF;">${b.rider}</strong><br>
        <a href="tel:${b.phone}" style="color: var(--accent-cyan); font-size: 0.78rem; text-decoration: none;">📞 ${b.phone}</a>
      </td>
      <td>
        <strong>${b.bike}</strong><br>
        <span style="font-family: var(--font-telemetry); font-size: 0.75rem; color: var(--accent-green);">${b.reg || 'NO PLATE'}</span>
      </td>
      <td style="font-size: 0.85rem;">
        ${b.service}
        ${b.notes ? `<div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">💬 "${b.notes}"</div>` : ''}
      </td>
      <td style="font-family: var(--font-telemetry); font-size: 0.78rem;">${b.slot}</td>
      <td>
        <span class="status-pill ${b.status}">${b.status}</span>
      </td>
      <td>
        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
          ${b.status === 'pending' ? `
            <button class="btn btn-primary btn-sm approve-booking-btn" data-id="${b.id}" title="Confirm Pass">✓ CONFIRM</button>
          ` : ''}
          ${b.status !== 'completed' ? `
            <button class="btn btn-secondary btn-sm dispatch-bay-btn" data-id="${b.id}" title="Assign to Workshop Bay">🚀 BAY</button>
            <button class="btn btn-ghost btn-sm complete-booking-btn" data-id="${b.id}" title="Mark as Completed" style="color: var(--accent-green);">✅</button>
          ` : ''}
          <button class="btn btn-secondary btn-sm notify-booking-btn" data-id="${b.id}" title="Send WhatsApp Update to Rider">
            💬 WA
          </button>
          <button class="btn btn-danger btn-sm delete-booking-btn" data-id="${b.id}" title="Delete Ticket">
            ✕
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  // Event Handlers
  tableBody.querySelectorAll('.approve-booking-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const b = bookingsData.find(x => x.id === id);
      if (b) {
        b.status = 'confirmed';
        DataStore.set(STORAGE_KEYS.BOOKINGS, bookingsData);
        fetch(`${getApiBaseUrl()}/api/bookings/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id, status: 'confirmed' })
        }).catch(() => {});
        renderBookingsTable();
        showToast(`VIP Pass ${id} for ${b.rider} CONFIRMED!`);
      }
    });
  });

  tableBody.querySelectorAll('.complete-booking-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const b = bookingsData.find(x => x.id === id);
      if (b) {
        b.status = 'completed';
        DataStore.set(STORAGE_KEYS.BOOKINGS, bookingsData);
        fetch(`${getApiBaseUrl()}/api/bookings/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id, status: 'completed' })
        }).catch(() => {});
        renderBookingsTable();
        showToast(`Ticket ${id} marked COMPLETED!`);
      }
    });
  });

  tableBody.querySelectorAll('.dispatch-bay-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const b = bookingsData.find(x => x.id === id);
      if (!b) return;

      const bayNumStr = prompt(`Assign ${b.rider}'s ${b.bike} to which Bay? (Enter 1 to 6):`, '1');
      const bayNum = parseInt(bayNumStr);
      if (bayNum >= 1 && bayNum <= 6) {
        const targetBay = baysData.find(bay => bay.id === bayNum);
        if (targetBay) {
          targetBay.bike = `${b.bike} (${b.reg || b.rider})`;
          targetBay.service = b.service;
          targetBay.status = 'tuning';
          targetBay.progress = 25;
          DataStore.set(STORAGE_KEYS.BAYS, baysData);
          syncBaysToServer();

          b.status = 'confirmed';
          DataStore.set(STORAGE_KEYS.BOOKINGS, bookingsData);
          fetch(`${getApiBaseUrl()}/api/bookings/update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id, status: 'confirmed' })
          }).catch(() => {});

          renderBookingsTable();
          renderBaysController();
          showToast(`Assigned ${b.rider}'s bike to Bay #${bayNum}!`);
        }
      }
    });
  });

  tableBody.querySelectorAll('.notify-booking-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const b = bookingsData.find(x => x.id === id);
      if (b) {
        const cleanPhone = b.phone.replace(/[^0-9]/g, '');
        const targetPhone = cleanPhone.startsWith('88') ? cleanPhone : `88${cleanPhone}`;
        const msg = `*M S MOTORS BD (MIRPUR-2)*\nHello ${b.rider},\nYour VIP Workshop Pass [${b.id}] is ${b.status.toUpperCase()}.\n• Bike: ${b.bike} (${b.reg || 'Registered'})\n• Service: ${b.service}\n• Time Slot: ${b.slot}\n• Location: 252 Mirpur-2 Main Road, Dhaka.\nHotline: 01975-723538 (Shahin / Fahad)`;
        window.open(`https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`, '_blank');
      }
    });
  });

  tableBody.querySelectorAll('.delete-booking-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (confirm(`Remove reservation ${id}?`)) {
        bookingsData = bookingsData.filter(b => b.id !== id);
        DataStore.set(STORAGE_KEYS.BOOKINGS, bookingsData);
        fetch(`${getApiBaseUrl()}/api/bookings/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id })
        }).catch(() => {});
        renderBookingsTable();
        showToast(`Booking ${id} removed.`);
      }
    });
  });
}

function setupBookingFilters() {
  const filterBtns = document.querySelectorAll('.booking-filter-btn');
  const searchInput = document.getElementById('booking-search-input');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentBookingFilter = btn.dataset.filter;
      renderBookingsTable();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentBookingSearch = e.target.value.trim();
      renderBookingsTable();
    });
  }
}

// Add Booking Directly from Admin Form
function setupNewBookingForm() {
  const form = document.getElementById('admin-new-booking-form');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const newBooking = {
        id: `MSM-${Math.floor(1000 + Math.random() * 9000)}`,
        rider: document.getElementById('new-book-rider').value.trim(),
        phone: document.getElementById('new-book-phone').value.trim(),
        bike: document.getElementById('new-book-bike').value.trim(),
        reg: document.getElementById('new-book-reg').value.trim() || 'DHAKA-METRO-LA-2026',
        service: document.getElementById('new-book-service').value,
        slot: document.getElementById('new-book-slot').value,
        status: 'confirmed',
        date: new Date().toISOString().split('T')[0]
      };

      fetch(`${getApiBaseUrl()}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBooking)
      }).catch(() => {});

      bookingsData.unshift(newBooking);
      DataStore.set(STORAGE_KEYS.BOOKINGS, bookingsData);
      renderBookingsTable();
      form.reset();
      showToast(`VIP Pass ${newBooking.id} created & confirmed!`);
    });
  }
}

// ==========================================================================
// 5. MASTER WORKSHOP SERVICES SUITE MANAGER (CRUD)
// ==========================================================================
function renderServicesTable() {
  const tableBody = document.getElementById('services-table-body');
  if (!tableBody) return;

  servicesData = DataStore.get(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
  updateHeaderStats();

  if (servicesData.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 30px; color: var(--text-muted);">
          No services registered. Add a new service below or restore factory defaults.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = servicesData.map(srv => `
    <tr>
      <td>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 1.6rem;">${srv.icon || '⚙️'}</span>
          <div>
            <strong style="color: #FFF; font-size: 0.95rem;">${srv.name}</strong>
            <p style="font-size: 0.78rem; color: var(--text-muted); max-width: 320px; line-height: 1.4; margin-top: 2px;">
              ${srv.desc}
            </p>
          </div>
        </div>
      </td>
      <td>
        <span class="status-pill confirmed">${srv.badge || 'WORKSHOP SERVICE'}</span>
      </td>
      <td style="font-family: var(--font-telemetry); font-weight: 800; color: var(--accent-amber); font-size: 1rem;">
        ৳${srv.price.toLocaleString()}
      </td>
      <td>
        <ul style="font-size: 0.75rem; color: var(--text-secondary); list-style: none; padding-left: 0;">
          ${(srv.specs || []).map(sp => `<li>● ${sp}</li>`).join('')}
        </ul>
      </td>
      <td>
        <div style="display: flex; gap: 6px;">
          <button class="btn btn-secondary btn-sm edit-service-price-btn" data-id="${srv.id}" title="Quick Edit Price">
            ✏️ ৳
          </button>
          <button class="btn btn-danger btn-sm delete-service-btn" data-id="${srv.id}" title="Delete Service">
            ✕
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  // Event Handlers for Price Edit & Delete
  tableBody.querySelectorAll('.edit-service-price-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const srv = servicesData.find(s => s.id === id);
      if (!srv) return;

      const newPriceStr = prompt(`Update Starting Price (BDT) for ${srv.name}:`, srv.price);
      if (newPriceStr !== null) {
        const newPrice = parseInt(newPriceStr);
        if (!isNaN(newPrice) && newPrice > 0) {
          srv.price = newPrice;
          DataStore.set(STORAGE_KEYS.SERVICES, servicesData);
          fetch(`${getApiBaseUrl()}/api/services`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(srv)
          }).catch(() => {});
          renderServicesTable();
          showToast(`Price for "${srv.name}" updated to ৳${newPrice.toLocaleString()}!`);
        }
      }
    });
  });

  tableBody.querySelectorAll('.delete-service-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const srv = servicesData.find(s => s.id === id);
      if (!srv) return;

      if (confirm(`Remove "${srv.name}" from public services and booking options?`)) {
        servicesData = servicesData.filter(s => s.id !== id);
        DataStore.set(STORAGE_KEYS.SERVICES, servicesData);
        fetch(`${getApiBaseUrl()}/api/services/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id })
        }).catch(() => {});
        renderServicesTable();
        showToast(`Service "${srv.name}" deleted.`);
      }
    });
  });
}

function setupServicesForm() {
  const form = document.getElementById('admin-add-service-form');
  const iconInput = document.getElementById('new-srv-icon');
  const iconPickers = document.querySelectorAll('.srv-icon-pick');

  iconPickers.forEach(btn => {
    btn.addEventListener('click', () => {
      if (iconInput) iconInput.value = btn.dataset.icon;
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('new-srv-name').value.trim();
      const badge = document.getElementById('new-srv-badge').value.trim();
      const icon = document.getElementById('new-srv-icon').value.trim() || '⚙️';
      const price = parseInt(document.getElementById('new-srv-price').value) || 5000;
      const desc = document.getElementById('new-srv-desc').value.trim();
      const spec1 = document.getElementById('new-srv-spec1').value.trim();
      const spec2 = document.getElementById('new-srv-spec2').value.trim();
      const spec3 = document.getElementById('new-srv-spec3').value.trim();

      const newService = {
        id: `srv-${Date.now().toString().slice(-4)}`,
        name: name,
        badge: badge.toUpperCase(),
        icon: icon,
        price: price,
        desc: desc,
        specs: [spec1, spec2, spec3].filter(Boolean)
      };

      servicesData.push(newService);
      DataStore.set(STORAGE_KEYS.SERVICES, servicesData);
      fetch(`${getApiBaseUrl()}/api/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newService)
      }).catch(() => {});

      renderServicesTable();
      form.reset();
      if (iconInput) iconInput.value = '⚙️';
      showToast(`Master Service "${newService.name}" published live to public site!`);
    });
  }
}

// ==========================================================================
// 6. GENUINE PARTS INVENTORY MANAGER WITH IMAGE CONTROLS
// ==========================================================================
function renderPartsManager() {
  const tableBody = document.getElementById('parts-table-body');
  if (!tableBody) return;

  partsData = DataStore.get(STORAGE_KEYS.PARTS, DEFAULT_PARTS);
  updateHeaderStats();

  tableBody.innerHTML = partsData.map(part => `
    <tr>
      <td>
        <div style="width: 48px; height: 48px; border-radius: 8px; overflow: hidden; background: #000; border: 1px solid var(--border-card); cursor: pointer;" title="Click to Change Image" class="change-part-photo" data-id="${part.id}">
          <img src="${part.img || 'assets/parts_vault.jpg'}" alt="${part.name}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>
      </td>
      <td>
        <strong style="color: #FFF;">${part.name}</strong><br>
        <span style="font-family: var(--font-telemetry); font-size: 0.72rem; color: var(--accent-cyan);">${part.id}</span> · 
        <span style="font-size: 0.72rem; color: var(--text-muted);">${part.compat}</span>
      </td>
      <td><span class="status-pill confirmed">${part.category.toUpperCase()}</span></td>
      <td><strong style="color: #FFF;">${part.brand}</strong></td>
      <td style="font-family: var(--font-telemetry); font-weight: 700; color: var(--accent-amber);">৳${part.price.toLocaleString()}</td>
      <td>
        <input type="number" class="form-input part-stock-input" data-id="${part.id}" value="${part.stock}" style="width: 70px; padding: 4px 8px;">
      </td>
      <td>
        <span class="status-pill ${part.stock > 0 ? 'completed' : 'cancelled'}">${part.stock > 0 ? 'IN STOCK' : 'OUT OF STOCK'}</span>
      </td>
      <td>
        <div style="display: flex; gap: 6px;">
          <button class="btn btn-secondary btn-sm change-part-photo" data-id="${part.id}" title="Change Photo">📷</button>
          <button class="btn btn-danger btn-sm delete-part-btn" data-id="${part.id}">✕</button>
        </div>
      </td>
    </tr>
  `).join('');

  // Change Photo on click
  tableBody.querySelectorAll('.change-part-photo').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.dataset.id;
      const part = partsData.find(p => p.id === id);
      if (!part) return;

      const newUrl = prompt(`Enter new image URL or asset path for ${part.name}:`, part.img || 'assets/parts_vault.jpg');
      if (newUrl && newUrl.trim()) {
        part.img = newUrl.trim();
        DataStore.set(STORAGE_KEYS.PARTS, partsData);
        fetch(`${getApiBaseUrl()}/api/parts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(part)
        }).catch(() => {});
        renderPartsManager();
        showToast(`Image updated for ${part.name}`);
      }
    });
  });

  tableBody.querySelectorAll('.part-stock-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const id = e.target.dataset.id;
      const part = partsData.find(p => p.id === id);
      if (part) {
        part.stock = parseInt(e.target.value) || 0;
        DataStore.set(STORAGE_KEYS.PARTS, partsData);
        fetch(`${getApiBaseUrl()}/api/parts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(part)
        }).catch(() => {});
        showToast(`Stock updated for ${part.name}`);
      }
    });
  });

  tableBody.querySelectorAll('.delete-part-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (confirm(`Delete part ${id}?`)) {
        partsData = partsData.filter(p => p.id !== id);
        DataStore.set(STORAGE_KEYS.PARTS, partsData);
        fetch(`${getApiBaseUrl()}/api/parts/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id })
        }).catch(() => {});
        renderPartsManager();
        showToast(`Part deleted from vault.`);
      }
    });
  });

  // Image Upload and Preview handlers
  const fileInput = document.getElementById('new-part-file-input');
  const urlInput = document.getElementById('new-part-img-url');
  const previewImg = document.getElementById('new-part-preview-img');
  const presetBtns = document.querySelectorAll('.preset-img-btn');

  let currentImageData = 'assets/parts_vault.jpg';

  if (urlInput && previewImg) {
    urlInput.addEventListener('input', (e) => {
      currentImageData = e.target.value.trim() || 'assets/parts_vault.jpg';
      previewImg.src = currentImageData;
    });
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.dataset.src;
      currentImageData = src;
      if (urlInput) urlInput.value = src;
      if (previewImg) previewImg.src = src;
      showToast(`Selected preset: ${btn.textContent}`);
    });
  });

  if (fileInput && previewImg) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (loadEvt) => {
          currentImageData = loadEvt.target.result;
          previewImg.src = currentImageData;
          if (urlInput) urlInput.value = '(Uploaded File Attached)';
          showToast(`Image loaded: ${file.name}`);
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Add Part Form Submission
  const addPartForm = document.getElementById('admin-add-part-form');
  if (addPartForm) {
    addPartForm.onsubmit = (e) => {
      e.preventDefault();
      const newPart = {
        id: `PART-0${partsData.length + 1}`,
        name: document.getElementById('new-part-name').value.trim(),
        category: document.getElementById('new-part-category').value,
        brand: document.getElementById('new-part-brand').value.trim(),
        compat: document.getElementById('new-part-compat').value.trim(),
        price: parseInt(document.getElementById('new-part-price').value) || 5000,
        stock: parseInt(document.getElementById('new-part-stock').value) || 1,
        img: currentImageData || 'assets/parts_vault.jpg',
        status: 'in-stock'
      };

      partsData.push(newPart);
      DataStore.set(STORAGE_KEYS.PARTS, partsData);
      fetch(`${getApiBaseUrl()}/api/parts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPart)
      }).catch(() => {});

      renderPartsManager();
      addPartForm.reset();
      if (previewImg) previewImg.src = 'assets/parts_vault.jpg';
      if (urlInput) urlInput.value = 'assets/parts_vault.jpg';
      currentImageData = 'assets/parts_vault.jpg';
      showToast(`Added ${newPart.name} with custom photo to vault!`);
    };
  }
}

// ==========================================================================
// 7. FACTORY RESET & EXPORT / IMPORT & STORAGE SYNC
// ==========================================================================
function setupTools() {
  const resetBtn = document.getElementById('reset-factory-btn');
  const exportBtn = document.getElementById('export-data-btn');
  const forceSyncBtn = document.getElementById('force-sync-btn');

  if (forceSyncBtn) {
    forceSyncBtn.addEventListener('click', () => {
      forceSyncBtn.textContent = '⏳ SYNCING...';
      syncBookingsFromServer(false).then(() => {
        showToast('Checked for new reservations across all devices!');
        setTimeout(() => {
          forceSyncBtn.textContent = '🔄 SYNC';
        }, 800);
      });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('Reset all workshop bays, bookings, services, and parts to factory state?')) {
        localStorage.removeItem(STORAGE_KEYS.BAYS);
        localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
        localStorage.removeItem(STORAGE_KEYS.PARTS);
        localStorage.removeItem(STORAGE_KEYS.SERVICES);
        baysData = DEFAULT_BAYS;
        bookingsData = DEFAULT_BOOKINGS;
        partsData = DEFAULT_PARTS;
        servicesData = DEFAULT_SERVICES;
        renderBaysController();
        renderBookingsTable();
        renderPartsManager();
        renderServicesTable();
        showToast('Factory database restored!');
      }
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const payload = {
        bays: baysData,
        bookings: bookingsData,
        parts: partsData,
        services: servicesData,
        exportedAt: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ms_motors_backup_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      showToast('Database exported as JSON file.');
    });
  }

  // Cross-tab and storage sync
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.BOOKINGS) {
      bookingsData = DataStore.get(STORAGE_KEYS.BOOKINGS, DEFAULT_BOOKINGS);
      renderBookingsTable();
    }
  });

  // Real-time polling every 3 seconds for instant multi-device / remote sync from anywhere
  setInterval(() => {
    syncBookingsFromServer(false);
  }, 3000);
}

// Initialize on Load
document.addEventListener('DOMContentLoaded', () => {
  setupAuth();
  setupTabs();
  renderBaysController();
  syncBookingsFromServer(true);
  setupBookingFilters();
  setupNewBookingForm();
  renderServicesTable();
  setupServicesForm();
  renderPartsManager();
  setupTools();
  updateHeaderStats();
});
