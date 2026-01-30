# Traffic Flow Simulator

A professional-grade traffic flow simulation system with AI-powered optimization, real-time visualization, and comprehensive analytics designed for traffic engineers and smart city researchers.

## Features

### 🚗 Realistic Traffic Simulation
- Multi-lane roads with configurable parameters
- Multiple vehicle types (cars, buses, trucks, emergency vehicles)
- Intelligent Driver Model (IDM) for realistic physics
- Traffic signal coordination
- Emergency vehicle priority

### 🤖 AI-Powered Optimization
- **Webster's Method** for adaptive signal timing
- Real-time congestion detection
- Traffic pattern analysis
- Predictive congestion alerts (5-15 minutes ahead)
- Confidence-scored predictions

### 📊 Comprehensive Analytics
- Real-time metrics dashboard
- Interactive Chart.js visualizations
- Historical data tracking
- Downloadable CSV reports
- Traffic density heatmaps

### 🎨 Premium UI/UX
- Dark and Light themes with smooth transitions
- Modern, responsive dashboard layout
- Real-time alerts and notifications
- Interactive controls
- 60 FPS canvas rendering

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Usage

### Controls

**Simulation Controls:**
- **Play/Pause**: Start or pause the simulation
- **Reset**: Clear all vehicles and restart
- **Speed**: Adjust simulation speed (0.5x - 5x)
- **Density**: Set traffic density (Low/Medium/High)
- **Spawn Rate**: Control vehicle spawn frequency

**AI Features:**
- **Signal Optimization**: Enable adaptive traffic light timing
- **Congestion Detection**: Real-time congestion monitoring
- **Predictive Alerts**: Forecast upcoming congestion
- **Heatmap**: Visualize traffic density overlay

### Analytics Dashboard

The right panel displays real-time charts:
- Vehicle count over time
- Average speed trends
- Traffic density visualization
- Waiting time distribution

Click the download icon to export simulation data as CSV.

## Architecture

### Modular Design

```
src/
├── simulation/       # Core simulation engine
│   ├── SimulationEngine.js
│   ├── RoadNetwork.js
│   ├── Vehicle.js
│   └── TrafficSignal.js
├── ai/              # AI & intelligence layer
│   ├── CongestionDetector.js
│   ├── SignalOptimizer.js
│   ├── PatternAnalyzer.js
│   └── PredictiveModel.js
├── rendering/       # Canvas visualization
│   ├── Renderer.js
│   ├── RoadRenderer.js
│   ├── VehicleRenderer.js
│   └── HeatmapRenderer.js
├── analytics/       # Data & reporting
│   ├── DataCollector.js
│   ├── ChartManager.js
│   └── ReportGenerator.js
├── ui/             # User interface
│   ├── ThemeManager.js
│   ├── ControlPanel.js
│   └── Dashboard.js
└── utils/          # Utilities
    ├── Config.js
    ├── MathUtils.js
    └── EventBus.js
```

### AI Algorithms

**Congestion Detection:**
- Analyzes traffic density, speed, and queue lengths
- Classifies congestion into 5 levels (none, low, medium, high, critical)
- Real-time alerts for detected congestion

**Signal Optimization (Webster's Method):**
- Calculates optimal cycle times based on traffic flow
- Dynamically adjusts green time allocation
- Reduces average delay and improves throughput

**Pattern Analysis:**
- Moving average algorithms for trend detection
- Peak hour identification
- Recurring congestion pattern recognition

**Predictive Model:**
- Linear extrapolation for short-term forecasting
- Confidence scoring based on data stability
- 10-minute prediction horizon

## Configuration

All parameters are centralized in `src/utils/Config.js`:

- **Simulation**: FPS, time steps, density levels
- **Vehicles**: Types, speeds, IDM parameters
- **Roads**: Lane widths, speed limits, network topology
- **Signals**: Cycle durations, phase timings
- **AI**: Algorithm thresholds and intervals
- **Rendering**: Colors, heatmap settings

## Performance

- **Target**: 60 FPS with 100+ vehicles
- **Rendering**: RequestAnimationFrame-based loop
- **Analytics**: 500ms update interval
- **Memory**: Efficient vehicle lifecycle management

## Technology Stack

- **Core**: Vanilla JavaScript (ES6 modules)
- **Build**: Vite
- **Charts**: Chart.js
- **Styling**: CSS Custom Properties (theme system)
- **Canvas**: 2D rendering context

## Browser Support

Modern browsers with ES6 module support:
- Chrome/Edge 61+
- Firefox 60+
- Safari 11+

## License

MIT

## Credits

Developed as a professional-grade traffic simulation system for research and educational purposes.
