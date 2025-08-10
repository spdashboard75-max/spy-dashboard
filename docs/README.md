# SPY Dashboard Project

## Quick Start

To run the SPY Dashboard locally:

### Option 1: Simple HTTP Server
```bash
# Using Python 3
python3 -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (if you have it)
npx http-server -p 8000
```

Then open http://localhost:8000 in your browser.

### Option 2: Direct File Access
Simply open `index.html` directly in your web browser. Most features will work, but some browsers may have restrictions on local file access.

### Option 3: Live Server (Recommended for Development)
If you have VS Code:
1. Install the "Live Server" extension
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Project Structure
```
spy-dashboard/
├── index.html              # 🏠 Main dashboard page
├── package.json            # 📦 Project configuration
├── README.md              # 📖 Main documentation
├── CHANGELOG.md           # 📝 Version history
├── assets/
│   ├── css/
│   │   ├── styles.css      # 🎨 Main styles
│   │   └── responsive.css  # 📱 Mobile styles
│   └── js/
│       ├── data.js         # 📊 SPY historical data
│       ├── calculations.js # 🧮 Math functions
│       ├── predictions.js  # 🔮 Prediction logic
│       ├── analytics.js    # 📈 Analytics features
│       └── main.js         # 🎯 Main controller
├── data/
│   └── traycsv.csv        # 📋 Original CSV data
└── docs/
    ├── README.md          # 📚 User documentation
    └── TECHNICAL.md       # 🔧 Technical docs
```

## Features Overview

### 📊 Historical Data Table
- Complete SPY monthly returns (2007-2025)
- Progressive value calculation from $140 base
- Visual indicators for gains/losses
- Mobile-responsive design

### 🔮 Prediction Tool
- Future value predictions up to 2035
- Month-specific calculations
- Confidence intervals and scenarios
- Clear methodology explanations

### 📈 Analytics Dashboard
- Performance statistics and insights
- Best/worst performing periods
- Annual breakdown and trends
- Export capabilities

## Browser Compatibility
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## No Installation Required
This is a pure client-side application with no dependencies. All processing happens in your browser.

---

**⚠️ Disclaimer**: For educational purposes only. Not investment advice.
