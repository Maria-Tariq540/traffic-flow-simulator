/**
 * Event Bus for Decoupled Module Communication
 * Publish-subscribe pattern for system-wide events
 */

class EventBus {
    constructor() {
        this.events = new Map();
        this.debugMode = false;
    }

    /**
     * Subscribe to an event
     * @param {string} eventName - Name of the event
     * @param {Function} callback - Function to call when event is emitted
     * @returns {Function} Unsubscribe function
     */
    on(eventName, callback) {
        if (!this.events.has(eventName)) {
            this.events.set(eventName, []);
        }

        this.events.get(eventName).push(callback);

        // Return unsubscribe function
        return () => this.off(eventName, callback);
    }

    /**
     * Unsubscribe from an event
     */
    off(eventName, callback) {
        if (!this.events.has(eventName)) return;

        const callbacks = this.events.get(eventName);
        const index = callbacks.indexOf(callback);

        if (index !== -1) {
            callbacks.splice(index, 1);
        }

        // Clean up empty event arrays
        if (callbacks.length === 0) {
            this.events.delete(eventName);
        }
    }

    /**
     * Emit an event
     */
    emit(eventName, data) {
        if (this.debugMode) {
            console.log(`[EventBus] ${eventName}`, data);
        }

        if (!this.events.has(eventName)) return;

        const callbacks = this.events.get(eventName);
        callbacks.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Error in event handler for ${eventName}:`, error);
            }
        });
    }

    /**
     * Subscribe to an event only once
     */
    once(eventName, callback) {
        const wrappedCallback = (data) => {
            callback(data);
            this.off(eventName, wrappedCallback);
        };

        this.on(eventName, wrappedCallback);
    }

    /**
     * Clear all event listeners
     */
    clear() {
        this.events.clear();
    }

    /**
     * Enable/disable debug mode
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
    }

    /**
     * Get list of all registered events
     */
    getEventNames() {
        return Array.from(this.events.keys());
    }

    /**
     * Get number of listeners for an event
     */
    getListenerCount(eventName) {
        if (!this.events.has(eventName)) return 0;
        return this.events.get(eventName).length;
    }
}

// Create singleton instance
const eventBus = new EventBus();

// Event name constants
export const Events = {
    // Simulation events
    SIMULATION_STARTED: 'simulation:started',
    SIMULATION_PAUSED: 'simulation:paused',
    SIMULATION_RESUMED: 'simulation:resumed',
    SIMULATION_RESET: 'simulation:reset',
    SIMULATION_SPEED_CHANGED: 'simulation:speedChanged',

    // Vehicle events
    VEHICLE_SPAWNED: 'vehicle:spawned',
    VEHICLE_DESPAWNED: 'vehicle:despawned',
    VEHICLE_STOPPED: 'vehicle:stopped',
    VEHICLE_COLLISION: 'vehicle:collision',

    // Traffic signal events
    SIGNAL_CHANGED: 'signal:changed',
    SIGNAL_OPTIMIZED: 'signal:optimized',

    // Congestion events
    CONGESTION_DETECTED: 'congestion:detected',
    CONGESTION_CLEARED: 'congestion:cleared',
    CONGESTION_PREDICTED: 'congestion:predicted',

    // Analytics events
    METRICS_UPDATED: 'metrics:updated',
    REPORT_GENERATED: 'report:generated',

    // UI events
    THEME_CHANGED: 'theme:changed',
    HEATMAP_TOGGLED: 'heatmap:toggled',

    // AI events
    AI_OPTIMIZATION_ENABLED: 'ai:optimizationEnabled',
    AI_OPTIMIZATION_DISABLED: 'ai:optimizationDisabled',
    PATTERN_DETECTED: 'pattern:detected'
};

export { eventBus };
export default eventBus;
