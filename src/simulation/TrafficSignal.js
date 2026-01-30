/**
 * Traffic Signal Management
 * Controls traffic lights at intersections with configurable phases
 */

import Config from '../utils/Config.js';
import { eventBus, Events } from '../utils/EventBus.js';

export class TrafficSignal {
    constructor(intersectionId, roads) {
        this.intersectionId = intersectionId;
        this.roads = roads; // Array of road IDs controlled by this signal

        // Signal states for each road: 'red', 'yellow', 'green'
        this.states = new Map();
        roads.forEach(roadId => {
            this.states.set(roadId, 'red');
        });

        // Timing configuration
        this.cycleDuration = Config.signals.defaultCycleDuration;
        this.yellowDuration = Config.signals.yellowDuration;
        this.greenDuration = Config.signals.minGreenDuration;

        // Current phase and timing
        this.currentPhase = 0;
        this.phaseElapsed = 0;
        this.phases = this.createPhases();

        // AI optimization
        this.optimized = false;
        this.optimizedGreenTimes = new Map();

        // Emergency override
        this.emergencyOverride = false;
        this.emergencyRoadId = null;

        this.initialize();
    }

    /**
     * Create signal phases based on road directions
     */
    createPhases() {
        const phases = [];

        // Separate roads by direction
        const horizontalRoads = this.roads.filter(roadId =>
            roadId.startsWith('h')
        );
        const verticalRoads = this.roads.filter(roadId =>
            roadId.startsWith('v')
        );

        // Phase 1: Horizontal roads green
        if (horizontalRoads.length > 0) {
            phases.push({
                greenRoads: horizontalRoads,
                duration: this.greenDuration
            });
        }

        // Phase 2: Vertical roads green
        if (verticalRoads.length > 0) {
            phases.push({
                greenRoads: verticalRoads,
                duration: this.greenDuration
            });
        }

        return phases;
    }

    /**
     * Initialize signal with first phase
     */
    initialize() {
        if (this.phases.length > 0) {
            this.setPhase(0);
        }
    }

    /**
     * Set current phase
     */
    setPhase(phaseIndex) {
        this.currentPhase = phaseIndex % this.phases.length;
        this.phaseElapsed = 0;

        const phase = this.phases[this.currentPhase];

        // Set all roads to red first
        this.roads.forEach(roadId => {
            this.states.set(roadId, 'red');
        });

        // Set green roads
        phase.greenRoads.forEach(roadId => {
            this.states.set(roadId, 'green');
        });

        eventBus.emit(Events.SIGNAL_CHANGED, {
            intersectionId: this.intersectionId,
            phase: this.currentPhase,
            states: Object.fromEntries(this.states)
        });
    }

    /**
     * Update signal state
     */
    update(deltaTime) {
        if (this.emergencyOverride) {
            return; // Don't update during emergency override
        }

        this.phaseElapsed += deltaTime;

        const phase = this.phases[this.currentPhase];
        let phaseDuration = phase.duration;

        // Use optimized duration if available
        if (this.optimized && this.optimizedGreenTimes.has(this.currentPhase)) {
            phaseDuration = this.optimizedGreenTimes.get(this.currentPhase);
        }

        // Check if we need to transition to yellow
        const timeUntilPhaseEnd = phaseDuration - this.phaseElapsed;

        if (timeUntilPhaseEnd <= this.yellowDuration && timeUntilPhaseEnd > 0) {
            // Set green roads to yellow
            phase.greenRoads.forEach(roadId => {
                if (this.states.get(roadId) === 'green') {
                    this.states.set(roadId, 'yellow');
                }
            });
        }

        // Check if phase is complete
        if (this.phaseElapsed >= phaseDuration) {
            this.setPhase(this.currentPhase + 1);
        }
    }

    /**
     * Get signal state for a road
     */
    getState(roadId) {
        return this.states.get(roadId) || 'red';
    }

    /**
     * Check if vehicle can proceed through intersection
     */
    canProceed(roadId) {
        const state = this.getState(roadId);
        return state === 'green' || state === 'yellow';
    }

    /**
     * Apply AI optimization to signal timings
     */
    applyOptimization(greenTimes) {
        this.optimized = true;

        // greenTimes is an array of durations for each phase
        greenTimes.forEach((duration, phaseIndex) => {
            this.optimizedGreenTimes.set(phaseIndex, duration);
            if (this.phases[phaseIndex]) {
                this.phases[phaseIndex].duration = duration;
            }
        });

        eventBus.emit(Events.SIGNAL_OPTIMIZED, {
            intersectionId: this.intersectionId,
            greenTimes
        });
    }

    /**
     * Reset to default timings
     */
    resetOptimization() {
        this.optimized = false;
        this.optimizedGreenTimes.clear();

        this.phases.forEach(phase => {
            phase.duration = this.greenDuration;
        });
    }

    /**
     * Activate emergency vehicle override
     */
    activateEmergencyOverride(roadId) {
        this.emergencyOverride = true;
        this.emergencyRoadId = roadId;

        // Set all roads to red except emergency road
        this.roads.forEach(id => {
            this.states.set(id, id === roadId ? 'green' : 'red');
        });
    }

    /**
     * Deactivate emergency override
     */
    deactivateEmergencyOverride() {
        this.emergencyOverride = false;
        this.emergencyRoadId = null;

        // Resume normal operation
        this.setPhase(this.currentPhase);
    }

    /**
     * Get current phase information
     */
    getCurrentPhaseInfo() {
        const phase = this.phases[this.currentPhase];
        let duration = phase.duration;

        if (this.optimized && this.optimizedGreenTimes.has(this.currentPhase)) {
            duration = this.optimizedGreenTimes.get(this.currentPhase);
        }

        return {
            phaseIndex: this.currentPhase,
            elapsed: this.phaseElapsed,
            duration,
            remaining: duration - this.phaseElapsed,
            greenRoads: phase.greenRoads
        };
    }

    /**
     * Apply optimized green times from AI
     */
    applyOptimization(greenTimes) {
        if (!greenTimes || greenTimes.length === 0) return;

        // Assuming this signal is part of a phase group
        // In a more complex system, we'd map road IDs to specific green times
        // For simplicity, we'll take the first relevant green time
        this.greenDuration = greenTimes[0];
        this.optimized = true;
    }

    /**
     * Reset to default timings
     */
    resetOptimization() {
        this.greenDuration = Config.signals.minGreenDuration;
        this.optimized = false;
    }
}

export default TrafficSignal;
