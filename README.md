# 💊 DoseCheck — Medication Calculator

A comprehensive medication dosage calculator built for nursing students and healthcare professionals. Perform weight-based dosing, BSA calculations, IV drip rate computations, and unit conversions — all from a clean, split-panel interface with built-in safety checks.

> **Built by Kwadwo** — Practical Nursing Student & Computer Science Student

---

## 📸 Overview

DoseCheck addresses a core nursing competency: safe medication administration. Dosage calculations are one of the most critical skills in clinical practice, and errors can have serious consequences. This app provides an intuitive, formula-transparent calculator that not only gives answers but **shows every step of the math** — reinforcing learning while ensuring accuracy.

The project demonstrates my ability to build clinical decision-support tools using front-end development, combining nursing pharmacology knowledge with interactive UI design.

---

## 🧮 Four Calculators

### 1. 💊 Weight-Based Dosage
The most common calculation in clinical nursing practice.

**Inputs:**
- Prescribed dose (mg/kg)
- Patient weight (kg or lbs — toggle to convert)
- Frequency (times per day)
- Available strength (mg/tablet or mg/mL)
- Formulation type (tablet or liquid)
- Optional: Safety range (min/max mg/kg/day)

**Outputs:**
- Single dose (mg)
- Total daily dose (mg)
- Amount to give (tablets or mL)
- Safety assessment (✅ Safe / ⚠️ Below Range / 🚨 Exceeds Max)
- Full formula breakdown

**Example:** A 70 kg patient prescribed 5 mg/kg of a medication TID (3×/day):
- Single dose: 350 mg
- Daily dose: 1050 mg
- With 500 mg tablets → 0.7 tablets per dose

---

### 2. 📐 BSA-Based Dosage (Mosteller Formula)
Used for chemotherapy, pediatric dosing, and other body-surface-area-dependent medications.

**Inputs:**
- Patient height (cm or inches — toggle to convert)
- Patient weight (kg or lbs — toggle to convert)
- Dose ordered (mg/m²) — optional

**Formula:**
```
BSA (m²) = √((height_cm × weight_kg) / 3600)
```

**Outputs:**
- Calculated BSA in m²
- If dose provided: total calculated dose (mg)
- Full Mosteller formula with substituted values

---

### 3. 💧 IV Drip Rate
Essential for IV medication administration and fluid management.

**Inputs:**
- Total volume to infuse (mL)
- Infusion time (hours and minutes)
- Drop factor: Macro (10, 15, or 20 gtts/mL) or Micro (60 gtts/mL)

**Formulas:**
```
Pump rate:   mL/hr    = Volume ÷ Time(hours)
Manual rate: gtts/min = (Volume × Drop Factor) ÷ Time(minutes)
```

**Outputs:**
- Flow rate for IV pump (mL/hr)
- Manual drip rate (gtts/min)
- Complete formula with substituted values

---

### 4. 🔄 Unit Converter
Quick conversions for common clinical measurements.

**Categories:**
| Category | Units |
|----------|-------|
| **Weight** | kg, lbs, g, mg, mcg, oz |
| **Volume** | L, mL, fl oz, cup, tbsp, tsp |
| **Length** | cm, in, m, ft, mm |
| **Temperature** | °C, °F, K |

Temperature uses direct conversion formulas. All other categories convert through a base unit for accuracy.

---

## ✨ Key Features

### 🎯 Input Validation
- All fields are validated before calculation
- Clear error messages highlight what needs to be corrected
- Empty or invalid inputs are caught gracefully

### ↔️ Live Unit Toggle
- Weight inputs: toggle between kg and lbs
- Height inputs: toggle between cm and inches
- Existing values are automatically converted when toggling

### 🛡️ Safety Range Check (Weight-Based)
- Optional min/max mg/kg/day safety parameters
- Three-tier safety assessment:
  - ✅ **Safe** — within therapeutic range
  - ⚠️ **Below Range** — under minimum effective dose
  - 🚨 **Exceeds Max** — over maximum safe dose

### 📜 Calculation History
- All calculations are saved to `localStorage`
- History drawer slides in from the right
- Each entry shows: calculator type, main result, detail, and timestamp
- Stores up to 50 recent calculations
- Clear all history with one click
- Badge counter shows total saved calculations

### 🌓 Dark / Light Mode
- Toggle between dark (deep violet) and light (soft lavender) themes
- Preference saved to `localStorage`
- Smooth CSS transitions on all themed elements

### 📱 Fully Responsive
- **Desktop (>800px):** Side-by-side split panel — inputs left, results right
- **Tablet (≤800px):** Stacked layout — inputs on top, results below
- **Mobile (≤550px):** Compact inputs with smaller padding
- **Small phones (≤380px):** Optimized for narrow screens

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Structure** | HTML5 semantic markup |
| **Styling** | CSS3 with custom properties (CSS variables) |
| **Logic** | Vanilla JavaScript (ES6+) |
| **Storage** | localStorage (theme + history) |
| **Dependencies** | None — zero external libraries |

---

## 📂 File Structure

```
dosecheck/
├── index.html     → App structure, all 4 calculator forms + result panels + history drawer
├── styles.css     → Deep violet palette, split-panel layout, responsive breakpoints
├── script.js      → Calculator engines, validation, history, unit conversions, theme
└── README.md      → This documentation
```

---

## 🎨 Design System

### Color Palette
| Token | Dark Mode | Light Mode |
|-------|----------|------------|
| **Primary** | `#a07cf5` (Violet) | `#7c5cd4` (Deep Purple) |
| **Secondary** | `#f07cc4` (Pink) | `#c45a9e` (Rose) |
| **Success** | `#4dd68e` (Green) | `#28a060` (Emerald) |
| **Warning** | `#f0b840` (Amber) | `#c89600` (Gold) |
| **Error** | `#f06a6a` (Red) | `#cc3e3e` (Crimson) |
| **Background** | `#0c0a14` | `#f5f3fa` |

### Layout
- **Split-panel design:** Input form on the left, sticky result panel on the right
- **Pill-tab selector:** Horizontal pill buttons for switching between calculators
- **History drawer:** Slides in from the right edge with overlay backdrop
- **Gradient calculate buttons** with subtle glow on hover

---

## 🧪 Data Architecture

### localStorage Keys
| Key | Purpose | Format |
|-----|---------|--------|
| `dc-theme` | Dark/light preference | `"dark"` or `"light"` |
| `dc-history` | Calculation history | JSON array of objects |

### History Entry Schema
```json
{
  "type": "Weight-Based Dose",
  "main": "350 mg per dose (0.7 tablet(s))",
  "detail": "5 mg/kg × 70 kg · 3×/day = 1050 mg/day",
  "time": "May 4, 2026 at 7:02 PM",
  "ts": 1746399720000
}
```

---

## 🚀 Getting Started

### Run Locally
1. Download all four files into one folder
2. Open `index.html` in any modern browser
3. No build step, server, or dependencies required

### Deploy
- Upload to **GitHub Pages**, **Netlify**, or **Vercel** for free hosting
- The app is entirely client-side — any static hosting works

---

## 🔮 Future Enhancements

- **Pediatric dosing presets** — common medications with pre-filled safe ranges
- **Creatinine clearance calculator** — Cockcroft-Gault formula for renal dosing
- **Dose rounding logic** — round to nearest practical tablet fraction (½, ¼)
- **Print/export results** — generate a calculation summary for clinical documentation
- **Medication database** — searchable drug list with built-in dosing parameters
- **Multi-language support** — French translations for Canadian healthcare settings

---

## 📜 Disclaimer

This tool is designed for **educational purposes only**. All medication dosing should be verified by a licensed healthcare professional before administration. DoseCheck does not replace clinical judgment, pharmacy verification, or institutional protocols.

---

## 👤 Author

**Kwadwo**
Practical Nursing Student · Computer Science Student
Bridging clinical care with technology.
