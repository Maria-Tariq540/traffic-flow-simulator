/**
 * Chart Manager
 * Manages Chart.js charts for analytics visualization
 */

import { Chart, registerables } from 'chart.js';

// Register Chart.js components
Chart.register(...registerables);

export class ChartManager {
    constructor() {
        this.charts = new Map();
        this.theme = 'light';
    }

    /**
     * Initialize all charts
     */
    initialize() {
        this.createVehicleChart();
        this.createSpeedChart();
        this.createDensityChart();
        this.createWaitTimeChart();
    }

    /**
     * Create vehicle count chart
     */
    createVehicleChart() {
        const ctx = document.getElementById('vehicleChart');
        if (!ctx) return;

        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Vehicle Count',
                    data: [],
                    borderColor: '#4c6ef5',
                    backgroundColor: 'rgba(76, 110, 245, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: this.getChartOptions('Vehicles')
        });

        this.charts.set('vehicle', chart);
    }

    /**
     * Create speed chart
     */
    createSpeedChart() {
        const ctx = document.getElementById('speedChart');
        if (!ctx) return;

        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Average Speed',
                    data: [],
                    borderColor: '#51cf66',
                    backgroundColor: 'rgba(81, 207, 102, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: this.getChartOptions('km/h')
        });

        this.charts.set('speed', chart);
    }

    /**
     * Create density chart
     */
    createDensityChart() {
        const ctx = document.getElementById('densityChart');
        if (!ctx) return;

        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Traffic Density',
                    data: [],
                    backgroundColor: 'rgba(255, 140, 66, 0.6)',
                    borderColor: '#ff8c42',
                    borderWidth: 1
                }]
            },
            options: this.getChartOptions('Density')
        });

        this.charts.set('density', chart);
    }

    /**
     * Create wait time chart
     */
    createWaitTimeChart() {
        const ctx = document.getElementById('waitTimeChart');
        if (!ctx) return;

        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Avg Wait Time',
                    data: [],
                    borderColor: '#ffd43b',
                    backgroundColor: 'rgba(255, 212, 59, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: this.getChartOptions('Seconds')
        });

        this.charts.set('waitTime', chart);
    }

    /**
     * Get common chart options
     */
    getChartOptions(yAxisLabel) {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    display: false,
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: yAxisLabel
                    },
                    grid: {
                        color: this.theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        color: this.theme === 'dark' ? '#ced4da' : '#495057'
                    }
                }
            },
            animation: {
                duration: 300
            }
        };
    }

    /**
     * Update charts with new data
     */
    update(historicalData) {
        const labels = this.generateLabels(historicalData.vehicleCount.length);

        // Update vehicle chart
        this.updateChart('vehicle', labels, historicalData.vehicleCount);

        // Update speed chart
        this.updateChart('speed', labels, historicalData.avgSpeed);

        // Update density chart
        this.updateChart('density', labels, historicalData.trafficDensity);

        // Update wait time chart
        this.updateChart('waitTime', labels, historicalData.avgWaitTime);
    }

    /**
     * Update individual chart
     */
    updateChart(chartName, labels, data) {
        const chart = this.charts.get(chartName);
        if (!chart) return;

        chart.data.labels = labels;
        chart.data.datasets[0].data = data;
        chart.update('none'); // Update without animation for performance
    }

    /**
     * Generate labels for x-axis
     */
    generateLabels(count) {
        const labels = [];
        for (let i = 0; i < count; i++) {
            labels.push('');
        }
        return labels;
    }

    /**
     * Update theme
     */
    updateTheme(theme) {
        this.theme = theme;

        this.charts.forEach(chart => {
            const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
            const tickColor = theme === 'dark' ? '#ced4da' : '#495057';

            if (chart.options.scales.y) {
                chart.options.scales.y.grid.color = gridColor;
                chart.options.scales.y.ticks.color = tickColor;
            }

            chart.update();
        });
    }

    /**
     * Destroy all charts
     */
    destroy() {
        this.charts.forEach(chart => chart.destroy());
        this.charts.clear();
    }
}

export default ChartManager;
