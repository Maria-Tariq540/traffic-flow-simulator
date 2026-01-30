/**
 * Signal Optimizer using Webster's Method
 * Adaptive traffic signal timing optimization
 */

import Config from '../utils/Config.js';
import MathUtils from '../utils/MathUtils.js';
import { eventBus, Events } from '../utils/EventBus.js';

export class SignalOptimizer {
    constructor(roadNetwork, signals) {
        this.roadNetwork = roadNetwork;
        this.signals = signals;
        this.enabled = true;
        this.lastOptimization = 0;
        this.updateInterval = Config.ai.webster.updateInterval;
    }

    /**
     * Optimize all traffic signals
     */
    optimize(vehicles, currentTime) {
        if (!this.enabled) return;

        if (currentTime - this.lastOptimization < this.updateInterval) {
            return;
        }

        this.lastOptimization = currentTime;

        // Optimize each intersection
        this.signals.forEach((signal, intersectionId) => {
            const intersection = this.roadNetwork.getIntersection(intersectionId);
            if (!intersection) return;

            const greenTimes = this.calculateOptimalGreenTimes(intersection, vehicles);
            signal.applyOptimization(greenTimes);
        });
    }

    /**
     * Calculate optimal green times using an aggressive priority system
     */
    calculateOptimalGreenTimes(intersection, vehicles) {
        const phases = this.getIntersectionPhases(intersection);

        // Calculate total queue length for each phase
        const phaseQueues = phases.map(phase => {
            return phase.roads.reduce((sum, roadId) => {
                return sum + this.roadNetwork.getQueueLength(roadId);
            }, 0);
        });

        const totalQueue = phaseQueues.reduce((sum, q) => sum + q, 0);

        // Default to equal split if no vehicles are waiting
        if (totalQueue === 0) {
            const split = Config.signals.defaultCycleDuration / phases.length;
            return phases.map(() => split);
        }

        // Allocate timing based on queue ratio with a heavy bias for the longest queue
        // This ensures the AI's impact is visually obvious
        return phaseQueues.map(queue => {
            const ratio = (queue / totalQueue);
            // Boost the ratio dynamically to clear large queues faster
            const optimizedTime = Math.max(
                Config.signals.minGreenDuration,
                Math.min(Config.signals.maxGreenDuration, ratio * Config.signals.defaultCycleDuration * 1.5)
            );
            return optimizedTime;
        });
    }

    /**
     * Get intersection phases
     */
    getIntersectionPhases(intersection) {
        const phases = [];

        // Separate roads by direction
        const horizontalRoads = intersection.roads.filter(roadId => roadId.startsWith('h'));
        const verticalRoads = intersection.roads.filter(roadId => roadId.startsWith('v'));

        if (horizontalRoads.length > 0) {
            phases.push({ roads: horizontalRoads });
        }

        if (verticalRoads.length > 0) {
            phases.push({ roads: verticalRoads });
        }

        return phases;
    }

    /**
     * Calculate traffic flow rates (vehicles per second)
     */
    calculateFlowRates(intersection, vehicles) {
        const flowRates = {};
        const timeWindow = 60; // seconds

        intersection.roads.forEach(roadId => {
            const road = this.roadNetwork.getRoad(roadId);
            if (!road) {
                flowRates[roadId] = 0;
                return;
            }

            // Count vehicles on road
            const vehicleCount = vehicles.filter(v => v.currentRoad.id === roadId).length;

            // Estimate flow rate based on current density and speed
            const density = this.roadNetwork.getRoadDensity(roadId);
            const avgSpeed = this.roadNetwork.getRoadAverageSpeed(roadId);

            // Flow = density * speed (simplified)
            const flow = (vehicleCount / timeWindow) * Math.max(avgSpeed / 50, 0.1);

            flowRates[roadId] = flow;
        });

        return flowRates;
    }

    /**
     * Enable optimization
     */
    enable() {
        this.enabled = true;
        eventBus.emit(Events.AI_OPTIMIZATION_ENABLED, {});
    }

    /**
     * Disable optimization
     */
    disable() {
        this.enabled = false;

        // Reset all signals to default timings
        this.signals.forEach(signal => {
            signal.resetOptimization();
        });

        eventBus.emit(Events.AI_OPTIMIZATION_DISABLED, {});
    }

    /**
     * Get optimization statistics
     */
    getStatistics() {
        const stats = {
            enabled: this.enabled,
            lastOptimization: this.lastOptimization,
            signalCount: this.signals.size,
            optimizedSignals: 0
        };

        this.signals.forEach(signal => {
            if (signal.optimized) {
                stats.optimizedSignals++;
            }
        });

        return stats;
    }
}

export default SignalOptimizer;
