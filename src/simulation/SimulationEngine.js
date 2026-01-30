/**
 * Simulation Engine
 * Main simulation loop coordinating all components
 */

import Config from '../utils/Config.js';
import MathUtils from '../utils/MathUtils.js';
import { eventBus, Events } from '../utils/EventBus.js';
import RoadNetwork from './RoadNetwork.js';
import Vehicle from './Vehicle.js';
import TrafficSignal from './TrafficSignal.js';

export class SimulationEngine {
    constructor() {
        this.roadNetwork = new RoadNetwork();
        this.vehicles = [];
        this.signals = new Map();

        // Simulation state
        this.running = false;
        this.time = 0;
        this.speedMultiplier = Config.simulation.speedMultipliers[Config.simulation.defaultSpeedIndex];
        this.densityLevel = 'medium';

        // Spawn control
        this.lastSpawnTime = 0;
        this.spawnInterval = Config.simulation.densityLevels.medium.spawnInterval;
        this.maxVehicles = Config.simulation.densityLevels.medium.maxVehicles;

        // Animation frame
        this.animationFrameId = null;
        this.lastFrameTime = 0;

        this.initializeSignals();
    }

    /**
     * Initialize traffic signals at intersections
     */
    initializeSignals() {
        this.roadNetwork.getAllIntersections().forEach(intersection => {
            const signal = new TrafficSignal(intersection.id, intersection.roads);
            this.signals.set(intersection.id, signal);
        });
    }

    /**
     * Start simulation
     */
    start() {
        if (this.running) return;

        this.running = true;
        this.lastFrameTime = performance.now();
        this.animationFrameId = requestAnimationFrame(this.loop.bind(this));

        eventBus.emit(Events.SIMULATION_STARTED, { time: this.time });
    }

    /**
     * Pause simulation
     */
    pause() {
        if (!this.running) return;

        this.running = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        eventBus.emit(Events.SIMULATION_PAUSED, { time: this.time });
    }

    /**
     * Resume simulation
     */
    resume() {
        if (this.running) return;

        this.running = true;
        this.lastFrameTime = performance.now();
        this.animationFrameId = requestAnimationFrame(this.loop.bind(this));

        eventBus.emit(Events.SIMULATION_RESUMED, { time: this.time });
    }

    /**
     * Reset simulation
     */
    reset() {
        this.pause();

        // Clear all vehicles
        this.vehicles.forEach(vehicle => {
            this.roadNetwork.removeVehicleFromRoad(vehicle.currentRoad.id, vehicle);
        });
        this.vehicles = [];

        // Reset time
        this.time = 0;
        this.lastSpawnTime = 0;

        // Reset signals
        this.signals.forEach(signal => {
            signal.initialize();
            signal.resetOptimization();
        });

        eventBus.emit(Events.SIMULATION_RESET, {});
    }

    /**
     * Main simulation loop
     */
    loop(currentTime) {
        if (!this.running) return;

        // Calculate delta time
        const deltaTimeMs = currentTime - this.lastFrameTime;
        const deltaTime = (deltaTimeMs / 1000) * this.speedMultiplier;
        this.lastFrameTime = currentTime;

        // Update simulation
        this.update(deltaTime);

        // Continue loop
        this.animationFrameId = requestAnimationFrame(this.loop.bind(this));
    }

    /**
     * Update simulation state
     */
    update(deltaTime) {
        this.time += deltaTime;

        // Boosted spawning for the first 5 seconds to fill screen
        if (this.time < 5) {
            for (let i = 0; i < 3; i++) this.spawnVehicles(deltaTime);
        } else {
            this.spawnVehicles(deltaTime);
        }

        // Update traffic signals
        this.updateSignals(deltaTime);

        // Update vehicles
        this.updateVehicles(deltaTime);

        // Update road network queue lengths
        this.roadNetwork.updateQueueLengths(this.vehicles);
    }

    /**
     * Spawn new vehicles based on density settings
     */
    spawnVehicles(deltaTime) {
        if (this.vehicles.length >= this.maxVehicles) return;

        this.lastSpawnTime += deltaTime * 1000; // Convert to ms

        if (this.lastSpawnTime >= this.spawnInterval) {
            this.lastSpawnTime = 0;

            // Select random vehicle type based on probabilities
            const vehicleType = this.selectVehicleType();

            // Select random spawn road
            const spawnRoad = this.selectSpawnRoad();

            if (spawnRoad) {
                // Check if spawn point is clear
                if (this.isSpawnPointClear(spawnRoad, vehicleType)) {
                    const vehicle = new Vehicle(vehicleType, spawnRoad, MathUtils.randomInt(0, spawnRoad.lanes - 1));
                    this.vehicles.push(vehicle);
                    this.roadNetwork.addVehicleToRoad(spawnRoad.id, vehicle);
                }
            }
        }
    }

    /**
     * Select vehicle type based on probabilities
     */
    selectVehicleType() {
        const rand = Math.random();
        let cumulative = 0;

        for (const [type, config] of Object.entries(Config.vehicles.types)) {
            cumulative += config.spawnProbability;
            if (rand <= cumulative) {
                return type;
            }
        }

        return 'car'; // Default
    }

    /**
   * Select random spawn road from entry points
   */
    selectSpawnRoad() {
        const entryPoints = Config.roads.entryPoints;
        if (!entryPoints || entryPoints.length === 0) return null;

        const randomId = entryPoints[MathUtils.randomInt(0, entryPoints.length - 1)];
        return this.roadNetwork.getRoad(randomId);
    }

    /**
     * Check if spawn point is clear for specific vehicle length
     */
    isSpawnPointClear(road, vehicleType) {
        const vehiclesOnRoad = this.roadNetwork.getVehiclesOnRoad(road.id);
        const vehicleLength = Config.vehicles.types[vehicleType].length;
        const buffer = 20; // Extra buffer space

        for (const vehicle of vehiclesOnRoad) {
            if (vehicle.distanceOnRoad < vehicleLength + buffer) {
                return false;
            }
        }

        return true;
    }

    /**
     * Update all traffic signals
     */
    updateSignals(deltaTime) {
        this.signals.forEach(signal => {
            // Check for emergency vehicles
            const emergencyVehicle = this.findEmergencyVehicleNearIntersection(signal.intersectionId);

            if (emergencyVehicle && !signal.emergencyOverride) {
                signal.activateEmergencyOverride(emergencyVehicle.currentRoad.id);
            } else if (!emergencyVehicle && signal.emergencyOverride) {
                signal.deactivateEmergencyOverride();
            }

            signal.update(deltaTime);
        });
    }

    /**
     * Find emergency vehicle near intersection
     */
    findEmergencyVehicleNearIntersection(intersectionId) {
        const intersection = this.roadNetwork.getIntersection(intersectionId);
        if (!intersection) return null;

        for (const vehicle of this.vehicles) {
            if (vehicle.isEmergency) {
                const dist = MathUtils.distance(
                    vehicle.x, vehicle.y,
                    intersection.x, intersection.y
                );

                if (dist < 50) {
                    return vehicle;
                }
            }
        }

        return null;
    }

    /**
     * Update all vehicles
     */
    updateVehicles(deltaTime) {
        const vehiclesToRemove = [];

        this.vehicles.forEach(vehicle => {
            // Find lead vehicle on same road
            const leadVehicle = this.findLeadVehicle(vehicle);

            // Find traffic signal for current road
            const signal = this.findSignalForRoad(vehicle.currentRoad.id);

            // Update vehicle
            const stillActive = vehicle.update(deltaTime, leadVehicle, signal, this.roadNetwork);

            if (!stillActive) {
                vehiclesToRemove.push(vehicle);
            }
        });

        // Remove inactive vehicles
        vehiclesToRemove.forEach(vehicle => {
            const index = this.vehicles.indexOf(vehicle);
            if (index !== -1) {
                this.vehicles.splice(index, 1);
            }
            this.roadNetwork.removeVehicleFromRoad(vehicle.currentRoad.id, vehicle);
        });
    }

    /**
     * Find lead vehicle on same road and lane
     */
    findLeadVehicle(vehicle) {
        const vehiclesOnRoad = this.roadNetwork.getVehiclesOnRoad(vehicle.currentRoad.id);

        let closestVehicle = null;
        let minDistance = Infinity;

        for (const other of vehiclesOnRoad) {
            if (other.id === vehicle.id) continue;
            if (other.lane !== vehicle.lane) continue;

            // Check if vehicle is ahead
            if (other.distanceOnRoad > vehicle.distanceOnRoad) {
                const distance = other.distanceOnRoad - vehicle.distanceOnRoad;
                if (distance < minDistance) {
                    minDistance = distance;
                    closestVehicle = other;
                }
            }
        }

        return closestVehicle;
    }

    /**
     * Find traffic signal controlling a road
     */
    findSignalForRoad(roadId) {
        for (const signal of this.signals.values()) {
            if (signal.roads.includes(roadId)) {
                return signal;
            }
        }
        return null;
    }

    /**
     * Set simulation speed
     */
    setSpeed(multiplierIndex) {
        const multipliers = Config.simulation.speedMultipliers;
        if (multiplierIndex >= 0 && multiplierIndex < multipliers.length) {
            this.speedMultiplier = multipliers[multiplierIndex];
            eventBus.emit(Events.SIMULATION_SPEED_CHANGED, {
                multiplier: this.speedMultiplier
            });
        }
    }

    /**
     * Set traffic density
     */
    setDensity(level) {
        const densityConfig = Config.simulation.densityLevels[level];
        if (densityConfig) {
            this.densityLevel = level;
            this.spawnInterval = densityConfig.spawnInterval;
            this.maxVehicles = densityConfig.maxVehicles;
        }
    }

    /**
     * Get simulation state for rendering
     */
    getState() {
        return {
            time: this.time,
            running: this.running,
            speedMultiplier: this.speedMultiplier,
            densityLevel: this.densityLevel,
            vehicleCount: this.vehicles.length,
            vehicles: this.vehicles.map(v => v.getRenderState()),
            signals: Array.from(this.signals.entries()).map(([id, signal]) => ({
                intersectionId: id,
                states: Object.fromEntries(signal.states),
                phaseInfo: signal.getCurrentPhaseInfo()
            }))
        };
    }

    /**
     * Get all vehicles
     */
    getVehicles() {
        return this.vehicles;
    }

    /**
     * Get all signals
     */
    getSignals() {
        return this.signals;
    }

    /**
     * Get road network
     */
    getRoadNetwork() {
        return this.roadNetwork;
    }
}

export default SimulationEngine;
