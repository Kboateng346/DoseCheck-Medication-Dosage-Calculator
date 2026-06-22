/* ============================================================
   DOSECHECK — COMPLETE APPLICATION LOGIC
   4 Calculators + History + Unit Conversions
   ============================================================ */

// ============================================================
// HELPERS
// ============================================================
const $ = id => document.getElementById(id);
function round(n, d = 2) { return Math.round(n * Math.pow(10, d)) / Math.pow(10, d); }
function now() {
  const d = new Date();
  const h = d.getHours(), m = d.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  const mm = String(m).padStart(2, '0');
  const mon = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${mon[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} at ${hh}:${mm} ${ampm}`;
}

// ============================================================
// THEME
// ============================================================
const html = document.documentElement;
const saved = localStorage.getItem('dc-theme');
if (saved) html.setAttribute('data-theme', saved);
if (html.getAttribute('data-theme') === 'light') $('themeIcon').textContent = '☀️';

$('themeToggle').addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('dc-theme', next);
  $('themeIcon').textContent = next === 'dark' ? '🌙' : '☀️';
});

// ============================================================
// CALCULATOR VIEW SWITCHING
// ============================================================
const pills = document.querySelectorAll('.calc-pill');
const views = document.querySelectorAll('.calc-view');

pills.forEach(pill => {
  pill.addEventListener('click', () => {
    pills.forEach(p => p.classList.remove('active'));
    views.forEach(v => v.classList.remove('active'));
    pill.classList.add('active');
    const id = 'view' + pill.dataset.calc.charAt(0).toUpperCase() + pill.dataset.calc.slice(1);
    $(id).classList.add('active');
  });
});

// ============================================================
// HISTORY
// ============================================================
let history = JSON.parse(localStorage.getItem('dc-history') || '[]');

function saveHistory(entry) {
  history.unshift({ ...entry, time: now(), ts: Date.now() });
  if (history.length > 50) history = history.slice(0, 50);
  localStorage.setItem('dc-history', JSON.stringify(history));
  updateHistCount();
}

function updateHistCount() {
  $('histCount').textContent = history.length;
}

function renderHistory() {
  const body = $('drawerBody');
  if (history.length === 0) {
    body.innerHTML = '<div class="hist-empty">No calculations yet.<br>Results will appear here after you calculate.</div>';
    return;
  }
  body.innerHTML = history.map(h => `
    <div class="hist-item">
      <div class="hist-type">${h.type}</div>
      <div class="hist-main">${h.main}</div>
      <div class="hist-detail">${h.detail}</div>
      <div class="hist-time">${h.time}</div>
    </div>
  `).join('');
}

// Drawer open/close
$('histToggle').addEventListener('click', () => {
  $('drawer').classList.add('open');
  $('drawerOverlay').classList.add('open');
  renderHistory();
});
$('drawerClose').addEventListener('click', closeDrawer);
$('drawerOverlay').addEventListener('click', closeDrawer);
function closeDrawer() {
  $('drawer').classList.remove('open');
  $('drawerOverlay').classList.remove('open');
}

$('clearHist').addEventListener('click', () => {
  history = [];
  localStorage.setItem('dc-history', '[]');
  updateHistCount();
  renderHistory();
});

updateHistCount();

// ============================================================
// 1. WEIGHT-BASED DOSAGE CALCULATOR
// ============================================================
let wIsKg = true;

$('wWeightSwap').addEventListener('click', () => {
  wIsKg = !wIsKg;
  $('wWeightUnit').textContent = wIsKg ? 'kg' : 'lbs';
  const input = $('wWeight');
  if (input.value) {
    input.value = wIsKg
      ? round(parseFloat(input.value) / 2.20462, 1)
      : round(parseFloat(input.value) * 2.20462, 1);
  }
});

$('wAvailForm').addEventListener('change', () => {
  $('wAvailUnit').textContent = $('wAvailForm').value === 'tab' ? 'mg/tab' : 'mg/mL';
});

$('wCalcBtn').addEventListener('click', () => {
  const dosePerKg = parseFloat($('wDose').value);
  let weight = parseFloat($('wWeight').value);
  const freq = parseInt($('wFreq').value) || 1;
  const avail = parseFloat($('wAvail').value);
  const form = $('wAvailForm').value;
  const safeMin = parseFloat($('wSafeMin').value);
  const safeMax = parseFloat($('wSafeMax').value);

  if (!dosePerKg || dosePerKg <= 0 || !weight || weight <= 0) {
    showError('wResult', 'Please enter a valid dose (mg/kg) and patient weight.');
    return;
  }

  // Convert to kg if needed
  const weightKg = wIsKg ? weight : weight / 2.20462;

  // Calculations
  const singleDose = round(dosePerKg * weightKg);
  const dailyDose = round(singleDose * freq);
  let amountToGive = '';
  let amountVal = 0;

  if (avail && avail > 0) {
    if (form === 'tab') {
      amountVal = round(singleDose / avail, 1);
      amountToGive = `${amountVal} tablet(s)`;
    } else {
      amountVal = round(singleDose / avail, 1);
      amountToGive = `${amountVal} mL`;
    }
  }

  // Safety check
  let safetyHTML = '';
  const hasSafety = !isNaN(safeMin) && !isNaN(safeMax) && safeMin > 0 && safeMax > 0;
  if (hasSafety) {
    const dailyPerKg = round(dailyDose / weightKg, 2);
    if (dailyPerKg >= safeMin && dailyPerKg <= safeMax) {
      safetyHTML = `<div class="safety-badge safe">✅ SAFE — ${dailyPerKg} mg/kg/day is within the safe range (${safeMin}–${safeMax} mg/kg/day)</div>`;
    } else if (dailyPerKg < safeMin) {
      safetyHTML = `<div class="safety-badge caution">⚠️ BELOW RANGE — ${dailyPerKg} mg/kg/day is below the minimum safe dose (${safeMin} mg/kg/day)</div>`;
    } else {
      safetyHTML = `<div class="safety-badge danger">🚨 EXCEEDS MAX — ${dailyPerKg} mg/kg/day exceeds the maximum safe dose (${safeMax} mg/kg/day)</div>`;
    }
  }

  const resultHTML = `
    <div class="anim-in">
      <div class="res-header">
        <div class="res-icon ok">💊</div>
        <div>
          <div class="res-title">Weight-Based Dose Result</div>
          <div class="res-subtitle">Patient: ${round(weightKg, 1)} kg · ${dosePerKg} mg/kg · ${freq}×/day</div>
        </div>
      </div>

      <div class="res-big">
        <div class="res-big-value">${singleDose} mg</div>
        <div class="res-big-label">Single Dose</div>
      </div>

      <div class="res-grid">
        <div class="res-stat">
          <div class="res-stat-val">${dailyDose} mg</div>
          <div class="res-stat-lbl">Total Daily Dose</div>
        </div>
        <div class="res-stat">
          <div class="res-stat-val">${amountToGive || 'N/A'}</div>
          <div class="res-stat-lbl">Amount to Give</div>
        </div>
        <div class="res-stat">
          <div class="res-stat-val">${freq}×</div>
          <div class="res-stat-lbl">Doses per Day</div>
        </div>
        <div class="res-stat">
          <div class="res-stat-val">${round(weightKg, 1)} kg</div>
          <div class="res-stat-lbl">Patient Weight</div>
        </div>
      </div>

      ${safetyHTML}

      <div class="formula-box">
        <strong>Formula:</strong><br>
        Single Dose = <span class="hl">${dosePerKg} mg/kg</span> × <span class="hl">${round(weightKg, 1)} kg</span> = <span class="hl">${singleDose} mg</span><br>
        Daily Dose = <span class="hl">${singleDose} mg</span> × <span class="hl">${freq}</span> = <span class="hl">${dailyDose} mg/day</span>
        ${avail ? `<br>Amount = <span class="hl">${singleDose} mg</span> ÷ <span class="hl">${avail} mg/${form === 'tab' ? 'tab' : 'mL'}</span> = <span class="hl">${amountToGive}</span>` : ''}
      </div>
    </div>
  `;

  $('wResult').innerHTML = resultHTML;

  saveHistory({
    type: 'Weight-Based Dose',
    main: `${singleDose} mg per dose (${amountToGive || 'N/A'})`,
    detail: `${dosePerKg} mg/kg × ${round(weightKg, 1)} kg · ${freq}×/day = ${dailyDose} mg/day`
  });
});

// ============================================================
// 2. BSA CALCULATOR (Mosteller Formula)
// ============================================================
let bHeightCm = true;
let bWeightKg = true;

$('bHeightSwap').addEventListener('click', () => {
  bHeightCm = !bHeightCm;
  $('bHeightUnit').textContent = bHeightCm ? 'cm' : 'in';
  const input = $('bHeight');
  if (input.value) {
    input.value = bHeightCm
      ? round(parseFloat(input.value) * 2.54, 1)
      : round(parseFloat(input.value) / 2.54, 1);
  }
});

$('bWeightSwap').addEventListener('click', () => {
  bWeightKg = !bWeightKg;
  $('bWeightUnit').textContent = bWeightKg ? 'kg' : 'lbs';
  const input = $('bWeight');
  if (input.value) {
    input.value = bWeightKg
      ? round(parseFloat(input.value) / 2.20462, 1)
      : round(parseFloat(input.value) * 2.20462, 1);
  }
});

$('bCalcBtn').addEventListener('click', () => {
  let height = parseFloat($('bHeight').value);
  let weight = parseFloat($('bWeight').value);
  const dosePerm2 = parseFloat($('bDose').value);

  if (!height || height <= 0 || !weight || weight <= 0) {
    showError('bResult', 'Please enter valid height and weight values.');
    return;
  }

  // Convert to cm and kg
  const heightCm = bHeightCm ? height : height * 2.54;
  const weightKg = bWeightKg ? weight : weight / 2.20462;

  // Mosteller formula: BSA (m²) = √((height_cm × weight_kg) / 3600)
  const bsa = round(Math.sqrt((heightCm * weightKg) / 3600), 4);

  let doseResult = '';
  let doseVal = 0;
  if (dosePerm2 && dosePerm2 > 0) {
    doseVal = round(dosePerm2 * bsa);
    doseResult = `${doseVal} mg`;
  }

  const resultHTML = `
    <div class="anim-in">
      <div class="res-header">
        <div class="res-icon ok">📐</div>
        <div>
          <div class="res-title">BSA Calculation Result</div>
          <div class="res-subtitle">Mosteller Formula · ${round(heightCm, 1)} cm · ${round(weightKg, 1)} kg</div>
        </div>
      </div>

      <div class="res-big">
        <div class="res-big-value">${bsa} m²</div>
        <div class="res-big-label">Body Surface Area</div>
      </div>

      <div class="res-grid">
        <div class="res-stat">
          <div class="res-stat-val">${round(heightCm, 1)} cm</div>
          <div class="res-stat-lbl">Height</div>
        </div>
        <div class="res-stat">
          <div class="res-stat-val">${round(weightKg, 1)} kg</div>
          <div class="res-stat-lbl">Weight</div>
        </div>
        ${dosePerm2 ? `
          <div class="res-stat">
            <div class="res-stat-val">${dosePerm2} mg/m²</div>
            <div class="res-stat-lbl">Dose Ordered</div>
          </div>
          <div class="res-stat">
            <div class="res-stat-val" style="color:var(--pri)">${doseResult}</div>
            <div class="res-stat-lbl">Calculated Dose</div>
          </div>
        ` : ''}
      </div>

      <div class="formula-box">
        <strong>Mosteller Formula:</strong><br>
        BSA = √(height × weight ÷ 3600)<br>
        BSA = √(<span class="hl">${round(heightCm, 1)}</span> × <span class="hl">${round(weightKg, 1)}</span> ÷ 3600) = <span class="hl">${bsa} m²</span>
        ${dosePerm2 ? `<br><br><strong>Dose Calculation:</strong><br>Dose = <span class="hl">${dosePerm2} mg/m²</span> × <span class="hl">${bsa} m²</span> = <span class="hl">${doseResult}</span>` : ''}
      </div>
    </div>
  `;

  $('bResult').innerHTML = resultHTML;

  saveHistory({
    type: 'BSA Dose',
    main: `BSA: ${bsa} m²${doseResult ? ` · Dose: ${doseResult}` : ''}`,
    detail: `Height: ${round(heightCm, 1)} cm · Weight: ${round(weightKg, 1)} kg${dosePerm2 ? ` · ${dosePerm2} mg/m²` : ''}`
  });
});

// ============================================================
// 3. IV DRIP RATE CALCULATOR
// ============================================================
$('dCalcBtn').addEventListener('click', () => {
  const volume = parseFloat($('dVolume').value);
  const hours = parseInt($('dTimeH').value) || 0;
  const minutes = parseInt($('dTimeM').value) || 0;
  const dropFactor = parseInt($('dDropFactor').value);
  const totalMinutes = (hours * 60) + minutes;

  if (!volume || volume <= 0) {
    showError('dResult', 'Please enter a valid volume to infuse.');
    return;
  }
  if (totalMinutes <= 0) {
    showError('dResult', 'Please enter a valid infusion time (at least 1 minute).');
    return;
  }

  const totalHours = totalMinutes / 60;
  const mlPerHr = round(volume / totalHours, 1);
  const gttsPerMin = round((volume * dropFactor) / totalMinutes, 1);

  // Time display
  const timeDisplay = hours > 0
    ? `${hours} hr${minutes > 0 ? ` ${minutes} min` : ''}`
    : `${minutes} min`;

  const resultHTML = `
    <div class="anim-in">
      <div class="res-header">
        <div class="res-icon ok">💧</div>
        <div>
          <div class="res-title">IV Drip Rate Result</div>
          <div class="res-subtitle">${volume} mL over ${timeDisplay} · ${dropFactor} gtts/mL</div>
        </div>
      </div>

      <div class="res-big">
        <div class="res-big-value">${mlPerHr} mL/hr</div>
        <div class="res-big-label">Flow Rate (for pump)</div>
      </div>

      <div class="res-grid">
        <div class="res-stat">
          <div class="res-stat-val" style="color:var(--sec)">${gttsPerMin} gtts/min</div>
          <div class="res-stat-lbl">Manual Drip Rate</div>
        </div>
        <div class="res-stat">
          <div class="res-stat-val">${volume} mL</div>
          <div class="res-stat-lbl">Total Volume</div>
        </div>
        <div class="res-stat">
          <div class="res-stat-val">${timeDisplay}</div>
          <div class="res-stat-lbl">Infusion Time</div>
        </div>
        <div class="res-stat">
          <div class="res-stat-val">${dropFactor}</div>
          <div class="res-stat-lbl">Drop Factor (gtts/mL)</div>
        </div>
      </div>

      <div class="formula-box">
        <strong>Pump Rate:</strong><br>
        mL/hr = Volume ÷ Time(hr)<br>
        mL/hr = <span class="hl">${volume}</span> ÷ <span class="hl">${round(totalHours, 2)}</span> = <span class="hl">${mlPerHr} mL/hr</span><br><br>
        <strong>Manual Drip Rate:</strong><br>
        gtts/min = (Volume × Drop Factor) ÷ Time(min)<br>
        gtts/min = (<span class="hl">${volume}</span> × <span class="hl">${dropFactor}</span>) ÷ <span class="hl">${totalMinutes}</span> = <span class="hl">${gttsPerMin} gtts/min</span>
      </div>
    </div>
  `;

  $('dResult').innerHTML = resultHTML;

  saveHistory({
    type: 'IV Drip Rate',
    main: `${mlPerHr} mL/hr · ${gttsPerMin} gtts/min`,
    detail: `${volume} mL over ${timeDisplay} · Drop factor: ${dropFactor} gtts/mL`
  });
});

// ============================================================
// 4. UNIT CONVERTER
// ============================================================
const UNITS = {
  weight: {
    units: ['kg', 'lbs', 'g', 'mg', 'mcg', 'oz'],
    base: 'g', // everything converts through grams
    toBase: { kg: 1000, lbs: 453.592, g: 1, mg: 0.001, mcg: 0.000001, oz: 28.3495 },
    labels: { kg: 'Kilograms', lbs: 'Pounds', g: 'Grams', mg: 'Milligrams', mcg: 'Micrograms', oz: 'Ounces' }
  },
  volume: {
    units: ['L', 'mL', 'fl oz', 'cup', 'tbsp', 'tsp'],
    base: 'mL',
    toBase: { 'L': 1000, 'mL': 1, 'fl oz': 29.5735, 'cup': 236.588, 'tbsp': 14.7868, 'tsp': 4.92892 },
    labels: { 'L': 'Litres', 'mL': 'Millilitres', 'fl oz': 'Fluid Ounces', 'cup': 'Cups', 'tbsp': 'Tablespoons', 'tsp': 'Teaspoons' }
  },
  length: {
    units: ['cm', 'in', 'm', 'ft', 'mm'],
    base: 'cm',
    toBase: { cm: 1, 'in': 2.54, m: 100, ft: 30.48, mm: 0.1 },
    labels: { cm: 'Centimetres', 'in': 'Inches', m: 'Metres', ft: 'Feet', mm: 'Millimetres' }
  },
  temperature: {
    units: ['°C', '°F', 'K'],
    labels: { '°C': 'Celsius', '°F': 'Fahrenheit', 'K': 'Kelvin' },
    // Special handling — not ratio-based
    special: true
  }
};

function tempConvert(val, from, to) {
  // Convert to Celsius first
  let c;
  if (from === '°C') c = val;
  else if (from === '°F') c = (val - 32) * 5 / 9;
  else c = val - 273.15; // K

  // Convert from Celsius to target
  if (to === '°C') return c;
  if (to === '°F') return (c * 9 / 5) + 32;
  return c + 273.15; // K
}

function populateConvertDropdowns() {
  const cat = $('cCategory').value;
  const cfg = UNITS[cat];
  const fromSel = $('cFrom');
  const toSel = $('cTo');

  fromSel.innerHTML = cfg.units.map((u, i) => `<option value="${u}">${u} — ${cfg.labels[u]}</option>`).join('');
  toSel.innerHTML = cfg.units.map((u, i) => `<option value="${u}" ${i === 1 ? 'selected' : ''}>${u} — ${cfg.labels[u]}</option>`).join('');

  $('cValueUnit').textContent = cfg.units[0];
}

$('cCategory').addEventListener('change', populateConvertDropdowns);
$('cFrom').addEventListener('change', () => {
  $('cValueUnit').textContent = $('cFrom').value;
});
populateConvertDropdowns();

$('cCalcBtn').addEventListener('click', () => {
  const cat = $('cCategory').value;
  const val = parseFloat($('cValue').value);
  const from = $('cFrom').value;
  const to = $('cTo').value;

  if (isNaN(val)) {
    showError('cResult', 'Please enter a valid numeric value.');
    return;
  }

  let result;
  const cfg = UNITS[cat];

  if (cfg.special) {
    result = round(tempConvert(val, from, to), 2);
  } else {
    const inBase = val * cfg.toBase[from];
    result = round(inBase / cfg.toBase[to], 6);
    // Clean trailing zeros for display
    result = parseFloat(result);
  }

  const resultHTML = `
    <div class="anim-in">
      <div class="res-header">
        <div class="res-icon ok">🔄</div>
        <div>
          <div class="res-title">Conversion Result</div>
          <div class="res-subtitle">${cat.charAt(0).toUpperCase() + cat.slice(1)} conversion</div>
        </div>
      </div>

      <div class="res-big">
        <div class="res-big-value">${result} ${to}</div>
        <div class="res-big-label">${cfg.labels[to]}</div>
      </div>

      <div class="res-grid">
        <div class="res-stat">
          <div class="res-stat-val">${val} ${from}</div>
          <div class="res-stat-lbl">Input Value</div>
        </div>
        <div class="res-stat">
          <div class="res-stat-val" style="color:var(--pri)">${result} ${to}</div>
          <div class="res-stat-lbl">Converted Value</div>
        </div>
      </div>

      <div class="formula-box">
        <span class="hl">${val} ${from}</span> = <span class="hl">${result} ${to}</span>
      </div>
    </div>
  `;

  $('cResult').innerHTML = resultHTML;

  saveHistory({
    type: 'Unit Conversion',
    main: `${val} ${from} → ${result} ${to}`,
    detail: `${cfg.labels[from]} to ${cfg.labels[to]}`
  });
});

// ============================================================
// ERROR DISPLAY
// ============================================================
function showError(panelId, msg) {
  $(panelId).innerHTML = `
    <div class="anim-in">
      <div class="res-header">
        <div class="res-icon err">⚠️</div>
        <div>
          <div class="res-title">Input Error</div>
          <div class="res-subtitle">Please correct the following:</div>
        </div>
      </div>
      <div style="padding:20px 0;text-align:center;color:var(--err);font-size:.92rem;font-weight:500">${msg}</div>
    </div>
  `;
}

// ============================================================
// LOGO HOME
// ============================================================
$('logoHome').addEventListener('click', e => {
  e.preventDefault();
  pills.forEach(p => p.classList.remove('active'));
  views.forEach(v => v.classList.remove('active'));
  pills[0].classList.add('active');
  views[0].classList.add('active');
});
