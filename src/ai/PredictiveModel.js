/**
 * Predictive Model
 * Short-term traffic congestion prediction based on historical data
 */

import Config from '../utils/Config.js';
import MathUtils from '../utils/MathUtils.js';
import { eventBus, Events } from '../utils/EventBus.js';

export class PredictiveModel {
    constructor() {
        this.historicalData = [];
        this.maxDataPoints = Config.ai.prediction.historicalDataPoints;
        this.predictionHorizon = Config.ai.prediction.horizonMinutes * 60; // Convert to seconds
        this.confidenceThreshold = Config.ai.prediction.confidenceThreshold;

        this.predictions = [];
        this.lastPrediction = 0;
        this.predictionInterval = 30000; // Predict every 30 seconds
    }

    /**
     * Record traffic metrics
     */
    recordMetrics(vehicles, congestionLevel, currentTime) {
        const metrics = {
            timestamp: currentTime,
            vehicleCount: vehicles.length,
            avgSpeed: this.calculateAverageSpeed(vehicles),
            congestionLevel: this.getCongestionScore(congestionLevel),
            density: this.calculateDensity(vehicles)
        };

        this.historicalData.push(metrics);

        // Limit data size
        if (this.historicalData.length > this.maxDataPoints) {
            this.historicalData.shift();
        }
    }

    /**
     * Generate predictions
     */
    predict(currentTime) {
        if (currentTime - this.lastPrediction < this.predictionInterval) {
            return null;
        }

        if (this.historicalData.length < 20) {
            return null; // Not enough data
        }

        this.lastPrediction = currentTime;

        // Predict congestion for next N minutes
        const prediction = this.generatePrediction();

        if (prediction && prediction.confidence >= this.confidenceThreshold) {
            this.predictions.push(prediction);

            // Emit prediction event if congestion is predicted
            if (prediction.predictedCongestion > 0.5) {
                eventBus.emit(Events.CONGESTION_PREDICTED, prediction);
            }
        }

        return prediction;
    }

    /**
     * Generate prediction using trend analysis
     */
    generatePrediction() {
        // Use recent data for prediction
        const recentData = this.historicalData.slice(-30);

        // Extract features
        const vehicleCounts = recentData.map(d => d.vehicleCount);
        const speeds = recentData.map(d => d.avgSpeed);
        const congestionScores = recentData.map(d => d.congestionLevel);

        // Calculate trends
        const vehicleCountTrend = this.calculateTrend(vehicleCounts);
        const speedTrend = this.calculateTrend(speeds);
        const congestionTrend = this.calculateTrend(congestionScores);

        // Current values
        const currentVehicleCount = vehicleCounts[vehicleCounts.length - 1];
        const currentSpeed = speeds[speeds.length - 1];
        const currentCongestion = congestionScores[congestionScores.length - 1];

        // Predict future values using linear extrapolation
        const timeSteps = this.predictionHorizon / 30; // 30 second intervals

        const predictedVehicleCount = currentVehicleCount + vehicleCountTrend * timeSteps;
        const predictedSpeed = currentSpeed + speedTrend * timeSteps;
        const predictedCongestion = MathUtils.clamp(
            currentCongestion + congestionTrend * timeSteps,
            0,
            1
        );

        // Calculate confidence based on data stability
        const confidence = this.calculateConfidence(recentData);

        return {
            timestamp: Date.now(),
            horizonMinutes: Config.ai.prediction.horizonMinutes,
            predictedVehicleCount: Math.max(0, Math.round(predictedVehicleCount)),
            predictedSpeed: Math.max(0, predictedSpeed),
            predictedCongestion,
            currentCongestion,
            confidence,
            trend: this.classifyTrend(congestionTrend)
        };
    }

    /**
     * Calculate trend (slope) in data
     */
    calculateTrend(data) {
        if (data.length < 2) return 0;

        const n = data.length;
        let sumX = 0;
        let sumY = 0;
        let sumXY = 0;
        let sumXX = 0;

        for (let i = 0; i < n; i++) {
            sumX += i;
            sumY += data[i];
            sumXY += i * data[i];
            sumXX += i * i;
        }

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        return isNaN(slope) ? 0 : slope;
    }

    /**
     * Calculate prediction confidence (0-1)
     */
    calculateConfidence(data) {
        if (data.length < 10) return 0.3;

        // Calculate variance in congestion scores
        const congestionScores = data.map(d => d.congestionLevel);
        const stdDev = MathUtils.standardDeviation(congestionScores);

        // Lower variance = higher confidence
        // Normalize to 0-1 range
        const confidence = Math.max(0, 1 - stdDev);

        return confidence;
    }

    /**
     * Classify trend
     */
    classifyTrend(slope) {
        if (slope > 0.01) return 'worsening';
        if (slope < -0.01) return 'improving';
        return 'stable';
    }

    /**
     * Get congestion score from level
     */
    getCongestionScore(level) {
        const scores = {
            'none': 0,
            'low': 0.25,
            'medium': 0.5,
            'high': 0.75,
            'critical': 1.0
        };

        return scores[level] || 0;
    }

    /**
     * Calculate average speed
     */
    calculateAverageSpeed(vehicles) {
        if (vehicles.length === 0) return 0;

        const totalSpeed = vehicles.reduce((sum, v) => sum + MathUtils.msToKmh(v.speed), 0);
        return totalSpeed / vehicles.length;
    }

    /**
     * Calculate traffic density
     */
    calculateDensity(vehicles) {
        // Simplified density calculation
        return Math.min(vehicles.length / 50, 1);
    }

    /**
     * Get latest prediction
     */
    getLatestPrediction() {
        if (this.predictions.length === 0) return null;
        return this.predictions[this.predictions.length - 1];
    }

    /**
     * Get all predictions
     */
    getAllPredictions() {
        return this.predictions;
    }

    /**
     * Clear data
     */
    clear() {
        this.historicalData = [];
        this.predictions = [];
    }
}

export default PredictiveModel;
