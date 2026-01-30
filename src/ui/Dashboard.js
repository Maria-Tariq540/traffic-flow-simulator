/**
 * Dashboard
 * Manages UI updates for statistics and alerts
 */

import { eventBus, Events } from '../utils/EventBus.js';

export class Dashboard {
    constructor() {
        this.setupElements();
        this.setupEventListeners();
    }

    /**
     * Setup DOM elements
     */
    setupElements() {
        this.elements = {
            vehicleCount: document.getElementById('vehicleCount'),
            avgSpeed: document.getElementById('avgSpeed'),
            avgWaitTime: document.getElementById('avgWaitTime'),
            congestionLevel: document.getElementById('congestionLevel'),
            alertsContainer: document.getElementById('alertsContainer')
        };
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        eventBus.on(Events.METRICS_UPDATED, (metrics) => {
            this.updateMetrics(metrics);
        });

        eventBus.on(Events.CONGESTION_DETECTED, (data) => {
            this.showAlert('warning', 'Congestion Detected',
                `${data.level.toUpperCase()} congestion on road ${data.roadId}`);
        });

        eventBus.on(Events.CONGESTION_PREDICTED, (prediction) => {
            if (prediction.predictedCongestion > 0.7) {
                this.showAlert('danger', 'Congestion Predicted',
                    `High congestion expected in ${prediction.horizonMinutes} minutes (${Math.round(prediction.confidence * 100)}% confidence)`);
            }
        });
    }

    /**
     * Update metrics display
     */
    updateMetrics(metrics) {
        if (this.elements.vehicleCount) {
            this.elements.vehicleCount.textContent = metrics.vehicleCount;
        }

        if (this.elements.avgSpeed) {
            this.elements.avgSpeed.textContent = `${metrics.avgSpeed} km/h`;
        }

        if (this.elements.avgWaitTime) {
            this.elements.avgWaitTime.textContent = `${metrics.avgWaitTime} s`;
        }

        if (this.elements.congestionLevel) {
            this.elements.congestionLevel.textContent = this.formatCongestionLevel(metrics.congestionLevel);
            this.elements.congestionLevel.className = 'stat-value';
            this.elements.congestionLevel.style.color = this.getCongestionColor(metrics.congestionLevel);
        }
    }

    /**
     * Format congestion level
     */
    formatCongestionLevel(level) {
        return level.charAt(0).toUpperCase() + level.slice(1);
    }

    /**
     * Get color for congestion level
     */
    getCongestionColor(level) {
        const colors = {
            'none': '#51cf66',
            'low': '#51cf66',
            'medium': '#ffd43b',
            'high': '#ff8c42',
            'critical': '#ff6b6b'
        };

        return colors[level] || '#51cf66';
    }

    /**
     * Show alert
     */
    showAlert(type, title, message) {
        if (!this.elements.alertsContainer) return;

        const alert = document.createElement('div');
        alert.className = `alert ${type}`;

        alert.innerHTML = `
      <div class="alert-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          ${this.getAlertIcon(type)}
        </svg>
      </div>
      <div class="alert-content">
        <div class="alert-title">${title}</div>
        <div class="alert-message">${message}</div>
      </div>
    `;

        this.elements.alertsContainer.appendChild(alert);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            alert.style.opacity = '0';
            alert.style.transform = 'translateX(-100%)';
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 300);
        }, 5000);
    }

    /**
     * Get SVG icon for alert type
     */
    getAlertIcon(type) {
        const icons = {
            success: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
            warning: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
            danger: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
            info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'
        };

        return icons[type] || icons.info;
    }
}

export default Dashboard;
