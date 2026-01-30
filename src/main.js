/**
 * Traffic Flow Simulator - Main Application
 * Professional-grade traffic simulation with AI optimization
 */

import './styles/main.css';

// Simulation
import SimulationEngine from './simulation/SimulationEngine.js';

// AI
import CongestionDetector from './ai/CongestionDetector.js';
import SignalOptimizer from './ai/SignalOptimizer.js';
import PatternAnalyzer from './ai/PatternAnalyzer.js';
import PredictiveModel from './ai/PredictiveModel.js';

// Rendering
import Renderer from './rendering/Renderer.js';
import RoadRenderer from './rendering/RoadRenderer.js';
import VehicleRenderer from './rendering/VehicleRenderer.js';
import HeatmapRenderer from './rendering/HeatmapRenderer.js';

// Analytics
import DataCollector from './analytics/DataCollector.js';
import ChartManager from './analytics/ChartManager.js';
import ReportGenerator from './analytics/ReportGenerator.js';

// UI
import ThemeManager from './ui/ThemeManager.js';
import ControlPanel from './ui/ControlPanel.js';
import Dashboard from './ui/Dashboard.js';

import { eventBus, Events } from './utils/EventBus.js';

class TrafficFlowSimulator {
    constructor() {
        this.initialize();
    }

    /**
     * Initialize application
     */
    async initialize() {
        console.log('🚦 Initializing Traffic Flow Simulator...');

        // Initialize theme
        this.themeManager = new ThemeManager();

        // Initialize simulation engine
        this.simulationEngine = new SimulationEngine();

        // Initialize AI modules
        this.congestionDetector = new CongestionDetector(this.simulationEngine.getRoadNetwork());
        this.signalOptimizer = new SignalOptimizer(
            this.simulationEngine.getRoadNetwork(),
            this.simulationEngine.getSignals()
        );
        this.patternAnalyzer = new PatternAnalyzer();
        this.predictiveModel = new PredictiveModel();

        // Initialize rendering
        const canvas = document.getElementById('simulationCanvas');
        this.renderer = new Renderer(canvas);
        this.roadRenderer = new RoadRenderer(this.renderer);
        this.vehicleRenderer = new VehicleRenderer(this.renderer);
        this.heatmapRenderer = new HeatmapRenderer(this.renderer);

        // Initialize analytics
        this.dataCollector = new DataCollector();
        this.chartManager = new ChartManager();
        this.chartManager.initialize();

        // Initialize UI
        this.dashboard = new Dashboard();
        this.controlPanel = new ControlPanel(
            this.simulationEngine,
            this.signalOptimizer,
            this.congestionDetector,
            this.predictiveModel,
            this.heatmapRenderer
        );

        // Setup event listeners
        this.setupEventListeners();

        // Setup download report button
        this.setupReportDownload();

        // Start render loop
        this.startRenderLoop();

        console.log('✅ Traffic Flow Simulator initialized successfully!');
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Theme change
        eventBus.on(Events.THEME_CHANGED, (data) => {
            this.renderer.updateThemeColors();
            this.roadRenderer.updateColors();
            this.chartManager.updateTheme(data.theme);
        });

        // Simulation reset
        eventBus.on(Events.SIMULATION_RESET, () => {
            this.dataCollector.clear();
            this.patternAnalyzer.clear();
            this.predictiveModel.clear();
        });
    }

    /**
     * Setup report download
     */
    setupReportDownload() {
        const downloadBtn = document.getElementById('downloadReport');

        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => {
                ReportGenerator.downloadCSV(this.dataCollector, this.simulationEngine);
            });
        }
    }

    /**
     * Start render loop
     */
    startRenderLoop() {
        const render = () => {
            // Get simulation state
            const state = this.simulationEngine.getState();
            const vehicles = this.simulationEngine.getVehicles();
            const roadNetwork = this.simulationEngine.getRoadNetwork();

            // Run AI analysis
            if (this.simulationEngine.running) {
                const currentTime = this.simulationEngine.time * 1000; // Convert to ms

                // Congestion detection
                this.congestionDetector.analyze(vehicles, currentTime);
                const congestionLevel = this.congestionDetector.getNetworkCongestion();

                // Signal optimization
                this.signalOptimizer.optimize(vehicles, currentTime);

                // Pattern analysis
                this.patternAnalyzer.recordData(vehicles, currentTime);

                // Predictive model
                this.predictiveModel.recordMetrics(vehicles, congestionLevel, currentTime);
                this.predictiveModel.predict(currentTime);

                // Data collection
                this.dataCollector.collect(vehicles, roadNetwork, congestionLevel, currentTime);
            }

            // Update charts
            const historicalData = this.dataCollector.getHistoricalData();
            this.chartManager.update(historicalData);

            // Render simulation
            this.renderer.beginFrame();

            // Render heatmap (if enabled)
            this.heatmapRenderer.render(roadNetwork, state.vehicles);

            // Render roads
            this.roadRenderer.render(roadNetwork);

            // Render vehicles
            this.vehicleRenderer.render(state.vehicles);

            this.renderer.endFrame();

            // Continue loop
            requestAnimationFrame(render);
        };

        render();
    }
}

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new TrafficFlowSimulator();
    });
} else {
    new TrafficFlowSimulator();
}
