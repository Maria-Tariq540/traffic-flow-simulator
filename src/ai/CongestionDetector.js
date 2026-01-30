/**
 * Congestion Detector
 * Real-time traffic congestion detection using density and queue analysis
 */

import Config from '../utils/Config.js';
import { eventBus, Events } from '../utils/EventBus.js';

export class CongestionDetector {
    constructor(roadNetwork) {
        this.roadNetwork = roadNetwork;
        this.congestionState = new Map(); // roadId -> congestion level
        this.lastUpdate = 0;
        this.updateInterval = 1000; // Update every second
    }

    /**
     * Analyze traffic and detect congestion
     */
    analyze(vehicles, currentTime) {
        if (currentTime - this.lastUpdate < this.updateInterval) {
            return;
        }

        this.lastUpdate = currentTime;
        const thresholds = Config.ai.congestion.densityThresholds;

        // Analyze each road
        this.roadNetwork.getAllRoads().forEach(road => {
            const density = this.calculateRoadDensity(road, vehicles);
            const avgSpeed = this.calculateAverageSpeed(road, vehicles);
            const queueLength = this.calculateQueueLength(road, vehicles);

            // Determine congestion level
            const level = this.determineCongestionLevel(density, avgSpeed, queueLength);

            // Check if congestion state changed
            const previousLevel = this.congestionState.get(road.id) || 'none';

            if (level !== previousLevel) {
                this.congestionState.set(road.id, level);

                if (level !== 'none' && level !== 'low') {
                    eventBus.emit(Events.CONGESTION_DETECTED, {
                        roadId: road.id,
                        level,
                        density,
                        avgSpeed,
                        queueLength
                    });
                } else if (previousLevel !== 'none' && previousLevel !== 'low') {
                    eventBus.emit(Events.CONGESTION_CLEARED, {
                        roadId: road.id,
                        previousLevel
                    });
                }
            }
        });
    }

    /**
     * Calculate road density (vehicles per meter)
     */
    calculateRoadDensity(road, vehicles) {
        const vehiclesOnRoad = vehicles.filter(v => v.currentRoad.id === road.id);

        if (road.length === 0) return 0;

        // Calculate total vehicle length on road
        const totalVehicleLength = vehiclesOnRoad.reduce((sum, v) => sum + v.length, 0);

        // Density = occupied length / total length
        return totalVehicleLength / road.length;
    }

    /**
     * Calculate average speed on road
     */
    calculateAverageSpeed(road, vehicles) {
        const vehiclesOnRoad = vehicles.filter(v => v.currentRoad.id === road.id);

        if (vehiclesOnRoad.length === 0) {
            return road.speedLimit;
        }

        const totalSpeed = vehiclesOnRoad.reduce((sum, v) => sum + v.speed, 0);
        return (totalSpeed / vehiclesOnRoad.length) * 3.6; // Convert to km/h
    }

    /**
     * Calculate queue length (stopped vehicles)
     */
    calculateQueueLength(road, vehicles) {
        const vehiclesOnRoad = vehicles.filter(v => v.currentRoad.id === road.id);

        // Count vehicles with speed < 5 km/h
        return vehiclesOnRoad.filter(v => v.speed * 3.6 < 5).length;
    }

    /**
     * Determine congestion level based on metrics
     */
    determineCongestionLevel(density, avgSpeed, queueLength) {
        const thresholds = Config.ai.congestion.densityThresholds;
        const speedThreshold = Config.ai.congestion.speedThreshold;
        const queueThreshold = Config.ai.congestion.queueLengthThreshold;

        // Critical congestion
        if (density >= thresholds.critical ||
            (avgSpeed < speedThreshold * 0.3 && queueLength > queueThreshold * 1.5)) {
            return 'critical';
        }

        // High congestion
        if (density >= thresholds.high ||
            (avgSpeed < speedThreshold * 0.5 && queueLength > queueThreshold)) {
            return 'high';
        }

        // Medium congestion
        if (density >= thresholds.medium ||
            avgSpeed < speedThreshold * 0.7) {
            return 'medium';
        }

        // Low congestion
        if (density >= thresholds.low) {
            return 'low';
        }

        return 'none';
    }

    /**
     * Get congestion state for road
     */
    getCongestionLevel(roadId) {
        return this.congestionState.get(roadId) || 'none';
    }

    /**
     * Get all congested roads
     */
    getCongestedRoads() {
        const congested = [];

        this.congestionState.forEach((level, roadId) => {
            if (level !== 'none' && level !== 'low') {
                congested.push({ roadId, level });
            }
        });

        return congested;
    }

    /**
     * Get congestion severity score (0-1)
     */
    getSeverityScore(level) {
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
     * Get overall network congestion
     */
    getNetworkCongestion() {
        if (this.congestionState.size === 0) return 'none';

        let totalScore = 0;
        let count = 0;

        this.congestionState.forEach(level => {
            totalScore += this.getSeverityScore(level);
            count++;
        });

        const avgScore = totalScore / count;

        if (avgScore >= 0.75) return 'critical';
        if (avgScore >= 0.5) return 'high';
        if (avgScore >= 0.3) return 'medium';
        if (avgScore >= 0.1) return 'low';
        return 'none';
    }
}

export default CongestionDetector;
