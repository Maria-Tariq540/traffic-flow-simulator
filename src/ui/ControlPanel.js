/**
 * Control Panel
 * Manages simulation control UI interactions
 */

import { eventBus, Events } from '../utils/EventBus.js';

export class ControlPanel {
    constructor(simulationEngine, signalOptimizer, congestionDetector, predictiveModel, heatmapRenderer) {
        this.simulationEngine = simulationEngine;
        this.signalOptimizer = signalOptimizer;
        this.congestionDetector = congestionDetector;
        this.predictiveModel = predictiveModel;
        this.heatmapRenderer = heatmapRenderer;

        this.setupControls();
    }

    /**
     * Setup all control interactions
     */
    setupControls() {
        this.setupPlayPauseButton();
        this.setupResetButton();
        this.setupSpeedControl();
        this.setupDensityControl();
        this.setupSpawnRateControl();
        this.setupAIToggles();
        this.setupHeatmapToggle();
    }

    /**
     * Setup play/pause button
     */
    setupPlayPauseButton() {
        const btn = document.getElementById('playPauseBtn');
        const btnText = btn?.querySelector('.btn-text');

        if (!btn) return;

        btn.addEventListener('click', () => {
            if (this.simulationEngine.running) {
                this.simulationEngine.pause();
                btn.classList.remove('playing');
                if (btnText) btnText.textContent = 'Resume';
            } else {
                this.simulationEngine.start();
                btn.classList.add('playing');
                if (btnText) btnText.textContent = 'Pause';
            }
        });
    }

    /**
     * Setup reset button
     */
    setupResetButton() {
        const btn = document.getElementById('resetBtn');

        if (!btn) return;

        btn.addEventListener('click', () => {
            this.simulationEngine.reset();

            // Reset play button state
            const playBtn = document.getElementById('playPauseBtn');
            const btnText = playBtn?.querySelector('.btn-text');
            if (playBtn) {
                playBtn.classList.remove('playing');
                if (btnText) btnText.textContent = 'Start';
            }
        });
    }

    /**
     * Setup speed control
     */
    setupSpeedControl() {
        const slider = document.getElementById('speedControl');
        const valueDisplay = document.getElementById('speedValue');

        if (!slider) return;

        const speeds = ['0.5x', '1x', '2x', '3x', '5x'];

        slider.addEventListener('input', (e) => {
            const index = parseInt(e.target.value);
            this.simulationEngine.setSpeed(index);

            if (valueDisplay) {
                valueDisplay.textContent = speeds[index];
            }
        });

        // Set initial value
        if (valueDisplay) {
            valueDisplay.textContent = speeds[parseInt(slider.value)];
        }
    }

    /**
     * Setup density control
     */
    setupDensityControl() {
        const slider = document.getElementById('densityControl');
        const valueDisplay = document.getElementById('densityValue');

        if (!slider) return;

        const levels = ['low', 'medium', 'high'];
        const labels = ['Low', 'Medium', 'High'];

        slider.addEventListener('input', (e) => {
            const index = parseInt(e.target.value);
            this.simulationEngine.setDensity(levels[index]);

            if (valueDisplay) {
                valueDisplay.textContent = labels[index];
            }
        });

        // Set initial value
        if (valueDisplay) {
            valueDisplay.textContent = labels[parseInt(slider.value)];
        }
    }

    /**
     * Setup spawn rate control
     */
    setupSpawnRateControl() {
        const slider = document.getElementById('spawnRate');
        const valueDisplay = document.getElementById('spawnRateValue');

        if (!slider) return;

        slider.addEventListener('input', (e) => {
            const rate = parseInt(e.target.value);

            if (valueDisplay) {
                valueDisplay.textContent = `${rate}/min`;
            }

            // Adjust spawn interval based on rate
            const intervalMs = 60000 / rate; // Convert rate per minute to interval
            this.simulationEngine.spawnInterval = intervalMs;
        });

        // Set initial value
        if (valueDisplay) {
            const rate = parseInt(slider.value);
            valueDisplay.textContent = `${rate}/min`;
        }
    }

    /**
     * Setup AI toggles
     */
    setupAIToggles() {
        // Signal optimization toggle
        const aiOptToggle = document.getElementById('aiOptimization');
        if (aiOptToggle) {
            aiOptToggle.addEventListener('change', (e) => {
                if (e.target.checked) {
                    this.signalOptimizer.enable();
                } else {
                    this.signalOptimizer.disable();
                }
            });
        }

        // Congestion detection toggle (always enabled, but can be toggled for alerts)
        const congestionToggle = document.getElementById('congestionDetection');
        if (congestionToggle) {
            congestionToggle.addEventListener('change', (e) => {
                // This would control whether to show congestion alerts
                // For now, it's always active
            });
        }

        // Predictive alerts toggle
        const predictiveToggle = document.getElementById('predictiveAlerts');
        if (predictiveToggle) {
            predictiveToggle.addEventListener('change', (e) => {
                // This would control whether to show predictive alerts
                // For now, it's always active
            });
        }
    }

    /**
     * Setup heatmap toggle
     */
    setupHeatmapToggle() {
        const toggle = document.getElementById('heatmapToggle');

        if (!toggle) return;

        toggle.addEventListener('change', (e) => {
            if (e.target.checked) {
                this.heatmapRenderer.enable();
            } else {
                this.heatmapRenderer.disable();
            }

            eventBus.emit(Events.HEATMAP_TOGGLED, { enabled: e.target.checked });
        });
    }
}

export default ControlPanel;
