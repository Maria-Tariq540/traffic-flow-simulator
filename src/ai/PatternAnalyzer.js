/**
 * Pattern Analyzer
 * Identifies traffic patterns and trends using moving averages
 */

import Config from '../utils/Config.js';
import MathUtils from '../utils/MathUtils.js';
import { eventBus, Events } from '../utils/EventBus.js';

export class PatternAnalyzer {
    constructor() {
        this.historicalData = [];
        this.maxDataPoints = Config.ai.patterns.windowSize;
        this.movingAverageWindow = Config.ai.patterns.movingAverageWindow;
        this.peakHourThreshold = Config.ai.patterns.peakHourThreshold;

        this.detectedPatterns = [];
    }

    /**
     * Record traffic data point
     */
    recordData(vehicles, currentTime) {
        const dataPoint = {
            timestamp: currentTime,
            vehicleCount: vehicles.length,
            avgSpeed: this.calculateAverageSpeed(vehicles),
            totalWaitTime: this.calculateTotalWaitTime(vehicles)
        };

        this.historicalData.push(dataPoint);

        // Limit historical data size
        if (this.historicalData.length > this.maxDataPoints) {
            this.historicalData.shift();
        }

        // Analyze patterns periodically
        if (this.historicalData.length >= this.movingAverageWindow) {
            this.analyzePatterns();
        }
    }

    /**
     * Calculate average speed across all vehicles
     */
    calculateAverageSpeed(vehicles) {
        if (vehicles.length === 0) return 0;

        const totalSpeed = vehicles.reduce((sum, v) => sum + MathUtils.msToKmh(v.speed), 0);
        return totalSpeed / vehicles.length;
    }

    /**
     * Calculate total wait time
     */
    calculateTotalWaitTime(vehicles) {
        return vehicles.reduce((sum, v) => sum + v.waitTime, 0);
    }

    /**
     * Analyze traffic patterns
     */
    analyzePatterns() {
        // Calculate moving averages
        const vehicleCounts = this.historicalData.map(d => d.vehicleCount);
        const speeds = this.historicalData.map(d => d.avgSpeed);

        const avgVehicleCount = MathUtils.mean(vehicleCounts);
        const avgSpeed = MathUtils.mean(speeds);

        const smoothedCounts = MathUtils.movingAverage(vehicleCounts, this.movingAverageWindow);
        const smoothedSpeeds = MathUtils.movingAverage(speeds, this.movingAverageWindow);

        // Detect peak hour
        const isPeakHour = this.detectPeakHour(smoothedCounts);

        // Detect speed trends
        const speedTrend = this.detectTrend(smoothedSpeeds);

        // Detect recurring congestion
        const recurringCongestion = this.detectRecurringCongestion(smoothedSpeeds);

        // Store detected patterns
        const pattern = {
            timestamp: Date.now(),
            isPeakHour,
            speedTrend,
            recurringCongestion,
            avgVehicleCount,
            avgSpeed
        };

        this.detectedPatterns.push(pattern);

        // Emit pattern detected event
        if (isPeakHour || speedTrend !== 'stable' || recurringCongestion) {
            eventBus.emit(Events.PATTERN_DETECTED, pattern);
        }
    }

    /**
     * Detect if current period is peak hour
     */
    detectPeakHour(smoothedCounts) {
        if (smoothedCounts.length === 0) return false;

        const recentCount = smoothedCounts[smoothedCounts.length - 1];
        const maxCount = Math.max(...smoothedCounts);

        return recentCount >= maxCount * this.peakHourThreshold;
    }

    /**
     * Detect trend in data (increasing, decreasing, stable)
     */
    detectTrend(data) {
        if (data.length < 5) return 'stable';

        // Use linear regression to detect trend
        const recent = data.slice(-10);
        const n = recent.length;

        let sumX = 0;
        let sumY = 0;
        let sumXY = 0;
        let sumXX = 0;

        for (let i = 0; i < n; i++) {
            sumX += i;
            sumY += recent[i];
            sumXY += i * recent[i];
            sumXX += i * i;
        }

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);

        // Classify trend based on slope
        if (slope > 0.5) return 'increasing';
        if (slope < -0.5) return 'decreasing';
        return 'stable';
    }

    /**
     * Detect recurring congestion patterns
     */
    detectRecurringCongestion(smoothedSpeeds) {
        if (smoothedSpeeds.length < 20) return false;

        // Count how many times speed drops below threshold
        const lowSpeedCount = smoothedSpeeds.filter(speed => speed < 20).length;

        // If more than 30% of data points show low speed, it's recurring
        return (lowSpeedCount / smoothedSpeeds.length) > 0.3;
    }

    /**
     * Get current pattern summary
     */
    getCurrentPattern() {
        if (this.detectedPatterns.length === 0) {
            return {
                isPeakHour: false,
                speedTrend: 'stable',
                recurringCongestion: false,
                avgVehicleCount: 0,
                avgSpeed: 0
            };
        }

        return this.detectedPatterns[this.detectedPatterns.length - 1];
    }

    /**
     * Get historical trends
     */
    getHistoricalTrends() {
        if (this.historicalData.length === 0) {
            return {
                vehicleCounts: [],
                speeds: [],
                waitTimes: []
            };
        }

        return {
            vehicleCounts: this.historicalData.map(d => d.vehicleCount),
            speeds: this.historicalData.map(d => d.avgSpeed),
            waitTimes: this.historicalData.map(d => d.totalWaitTime)
        };
    }

    /**
     * Clear historical data
     */
    clear() {
        this.historicalData = [];
        this.detectedPatterns = [];
    }
}

export default PatternAnalyzer;
