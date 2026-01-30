/**
 * Data Collector
 * Collects and tracks simulation metrics for analytics
 */

import Config from '../utils/Config.js';
import MathUtils from '../utils/MathUtils.js';
import { eventBus, Events } from '../utils/EventBus.js';

export class DataCollector {
    constructor() {
        this.metrics = {
            vehicleCount: [],
            avgSpeed: [],
            avgWaitTime: [],
            trafficDensity: [],
            congestionLevel: []
        };

        this.maxDataPoints = Config.analytics.chartDataPoints;
        this.updateInterval = Config.analytics.updateInterval;
        this.lastUpdate = 0;

        this.currentMetrics = {
            vehicleCount: 0,
            avgSpeed: 0,
            avgWaitTime: 0,
            trafficDensity: 0,
            congestionLevel: 'none'
        };
    }

    /**
     * Collect metrics from simulation
     */
    collect(vehicles, roadNetwork, congestionLevel, currentTime) {
        if (currentTime - this.lastUpdate < this.updateInterval) {
            return;
        }

        this.lastUpdate = currentTime;

        // Calculate metrics
        const vehicleCount = vehicles.length;
        const avgSpeed = this.calculateAverageSpeed(vehicles);
        const avgWaitTime = this.calculateAverageWaitTime(vehicles);
        const trafficDensity = this.calculateTrafficDensity(roadNetwork, vehicles);

        // Store current metrics
        this.currentMetrics = {
            vehicleCount,
            avgSpeed,
            avgWaitTime,
            trafficDensity,
            congestionLevel
        };

        // Add to historical data
        this.metrics.vehicleCount.push(vehicleCount);
        this.metrics.avgSpeed.push(avgSpeed);
        this.metrics.avgWaitTime.push(avgWaitTime);
        this.metrics.trafficDensity.push(trafficDensity);
        this.metrics.congestionLevel.push(congestionLevel);

        // Limit data points
        Object.keys(this.metrics).forEach(key => {
            if (this.metrics[key].length > this.maxDataPoints) {
                this.metrics[key].shift();
            }
        });

        // Emit metrics updated event
        eventBus.emit(Events.METRICS_UPDATED, this.currentMetrics);
    }

    /**
     * Calculate average speed
     */
    calculateAverageSpeed(vehicles) {
        if (vehicles.length === 0) return 0;

        const totalSpeed = vehicles.reduce((sum, v) => sum + MathUtils.msToKmh(v.speed), 0);
        return Math.round(totalSpeed / vehicles.length);
    }

    /**
     * Calculate average wait time
     */
    calculateAverageWaitTime(vehicles) {
        if (vehicles.length === 0) return 0;

        const totalWaitTime = vehicles.reduce((sum, v) => sum + v.waitTime, 0);
        return Math.round(totalWaitTime / vehicles.length);
    }

    /**
     * Calculate traffic density
     */
    calculateTrafficDensity(roadNetwork, vehicles) {
        const roads = roadNetwork.getAllRoads();
        if (roads.length === 0) return 0;

        let totalDensity = 0;
        roads.forEach(road => {
            totalDensity += roadNetwork.getRoadDensity(road.id);
        });

        return totalDensity / roads.length;
    }

    /**
     * Get current metrics
     */
    getCurrentMetrics() {
        return { ...this.currentMetrics };
    }

    /**
     * Get historical data
     */
    getHistoricalData() {
        return {
            vehicleCount: [...this.metrics.vehicleCount],
            avgSpeed: [...this.metrics.avgSpeed],
            avgWaitTime: [...this.metrics.avgWaitTime],
            trafficDensity: [...this.metrics.trafficDensity],
            congestionLevel: [...this.metrics.congestionLevel]
        };
    }

    /**
     * Get summary statistics
     */
    getSummary() {
        return {
            totalDataPoints: this.metrics.vehicleCount.length,
            avgVehicleCount: MathUtils.mean(this.metrics.vehicleCount),
            maxVehicleCount: Math.max(...this.metrics.vehicleCount, 0),
            avgSpeed: MathUtils.mean(this.metrics.avgSpeed),
            avgWaitTime: MathUtils.mean(this.metrics.avgWaitTime),
            avgDensity: MathUtils.mean(this.metrics.trafficDensity)
        };
    }

    /**
     * Clear all data
     */
    clear() {
        Object.keys(this.metrics).forEach(key => {
            this.metrics[key] = [];
        });

        this.currentMetrics = {
            vehicleCount: 0,
            avgSpeed: 0,
            avgWaitTime: 0,
            trafficDensity: 0,
            congestionLevel: 'none'
        };
    }
}

export default DataCollector;
