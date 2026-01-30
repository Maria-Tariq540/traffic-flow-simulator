/**
 * Vehicle Class with Intelligent Driver Model (IDM)
 * Realistic vehicle behavior with physics-based movement
 */

import Config from '../utils/Config.js';
import MathUtils from '../utils/MathUtils.js';
import { eventBus, Events } from '../utils/EventBus.js';

let vehicleIdCounter = 0;

export class Vehicle {
    constructor(type, road, lane = 0) {
        this.id = `vehicle_${vehicleIdCounter++}`;
        this.type = type;

        // Get vehicle configuration
        const config = Config.vehicles.types[type];
        this.width = config.width;
        this.length = config.length;
        this.maxSpeed = MathUtils.kmhToMs(config.maxSpeed);
        this.maxAcceleration = config.maxAcceleration;
        this.maxDeceleration = config.maxDeceleration;
        this.color = config.color;

        // Position and movement
        this.x = road.start.x;
        this.y = road.start.y;
        this.angle = road.angle;
        this.speed = 0; // m/s
        this.acceleration = 0;
        this.lane = lane;

        // Road tracking
        this.currentRoad = road;
        this.distanceOnRoad = 0;
        this.targetRoad = null;

        // IDM parameters
        this.desiredSpeed = this.maxSpeed * MathUtils.random(0.85, 1.0);
        this.desiredTimeHeadway = Config.vehicles.idm.desiredTimeHeadway;
        this.minSpacing = Config.vehicles.idm.minSpacing;
        this.comfortableDeceleration = Config.vehicles.idm.comfortableDeceleration;

        // State tracking
        this.waitTime = 0;
        this.totalDistance = 0;
        this.stoppedAtSignal = false;
        this.isEmergency = (type === 'emergency');

        // Visual state
        this.brakeLights = false;
        this.turnSignal = null; // 'left', 'right', or null
        this.emergencyLights = this.isEmergency;

        eventBus.emit(Events.VEHICLE_SPAWNED, { vehicleId: this.id, type: this.type });
    }

    /**
     * Update vehicle state using IDM
     */
    update(deltaTime, leadVehicle, trafficSignal, roadNetwork) {
        // Calculate IDM acceleration
        const idmAccel = this.calculateIDMAcceleration(leadVehicle);

        // Check traffic signal
        const signalAccel = this.checkTrafficSignal(trafficSignal);

        // Take minimum acceleration (most restrictive)
        this.acceleration = Math.min(idmAccel, signalAccel);

        // Clamp acceleration
        this.acceleration = MathUtils.clamp(
            this.acceleration,
            -this.maxDeceleration,
            this.maxAcceleration
        );

        // Update speed
        this.speed += this.acceleration * deltaTime;
        this.speed = MathUtils.clamp(this.speed, 0, this.maxSpeed);

        // Update brake lights
        this.brakeLights = this.acceleration < -0.5;

        // Track wait time
        if (this.speed < 1) {
            this.waitTime += deltaTime;
            if (this.waitTime > 0.5 && !this.stoppedAtSignal) {
                this.stoppedAtSignal = true;
                eventBus.emit(Events.VEHICLE_STOPPED, { vehicleId: this.id });
            }
        } else {
            this.stoppedAtSignal = false;
        }

        // Update position
        const distance = this.speed * deltaTime;
        this.distanceOnRoad += distance;
        this.totalDistance += distance;

        // Calculate new position along road
        this.updatePositionOnRoad();

        // Check if reached end of road
        if (this.distanceOnRoad >= this.currentRoad.length) {
            return this.handleRoadTransition(roadNetwork);
        }

        return true; // Vehicle still active
    }

    /**
     * Calculate acceleration using Intelligent Driver Model
     */
    calculateIDMAcceleration(leadVehicle) {
        // Free road acceleration
        const speedRatio = this.speed / this.desiredSpeed;
        const freeAccel = this.maxAcceleration * (1 - Math.pow(speedRatio, 4));

        // If no lead vehicle, use free acceleration
        if (!leadVehicle) {
            return freeAccel;
        }

        // Calculate desired spacing
        const speedDiff = this.speed - leadVehicle.speed;
        const desiredSpacing = this.minSpacing +
            this.speed * this.desiredTimeHeadway +
            (this.speed * speedDiff) / (2 * Math.sqrt(this.maxAcceleration * this.comfortableDeceleration));

        // Calculate actual spacing
        const actualSpacing = this.calculateSpacing(leadVehicle);

        // Interaction term
        const spacingRatio = desiredSpacing / Math.max(actualSpacing, 0.1);
        const interactionAccel = -this.maxAcceleration * Math.pow(spacingRatio, 2);

        return freeAccel + interactionAccel;
    }

    /**
     * Calculate spacing to lead vehicle
     */
    calculateSpacing(leadVehicle) {
        const distance = MathUtils.distance(
            this.x, this.y,
            leadVehicle.x, leadVehicle.y
        );

        // Subtract vehicle lengths
        return Math.max(distance - this.length - leadVehicle.length, 0);
    }

    /**
     * Check traffic signal and return deceleration if needed
     */
    checkTrafficSignal(trafficSignal) {
        if (!trafficSignal) return Infinity;

        // Emergency vehicles can override signals
        if (this.isEmergency) {
            return Infinity;
        }

        const signalState = trafficSignal.getState(this.currentRoad.id);

        // Green light - proceed normally
        if (signalState === 'green') {
            return Infinity;
        }

        // Calculate distance to intersection
        const distToEnd = this.currentRoad.length - this.distanceOnRoad;

        // Yellow light - try to stop if safe, otherwise proceed
        if (signalState === 'yellow') {
            const stoppingDistance = (this.speed * this.speed) / (2 * this.comfortableDeceleration);

            if (distToEnd > stoppingDistance + 5) {
                // Can stop safely
                return this.calculateStoppingAcceleration(distToEnd);
            }
            // Too close to stop safely, proceed through
            return Infinity;
        }

        // Red light - must stop
        if (signalState === 'red') {
            if (distToEnd < 2) {
                // Very close to intersection, hard brake
                return -this.maxDeceleration;
            }
            return this.calculateStoppingAcceleration(distToEnd);
        }

        return Infinity;
    }

    /**
     * Calculate acceleration needed to stop at distance
     */
    calculateStoppingAcceleration(distance) {
        if (distance <= 0) return -this.maxDeceleration;

        // v² = u² + 2as, solve for a
        // 0 = speed² + 2 * a * distance
        const accel = -(this.speed * this.speed) / (2 * distance);
        return Math.max(accel, -this.maxDeceleration);
    }

    /**
     * Update position along current road
     */
    updatePositionOnRoad() {
        const road = this.currentRoad;
        const progress = this.distanceOnRoad / road.length;

        // Interpolate position
        this.x = MathUtils.lerp(road.start.x, road.end.x, progress);
        this.y = MathUtils.lerp(road.start.y, road.end.y, progress);
        this.angle = road.angle;

        // Add lane offset
        const laneOffset = (this.lane - (road.lanes - 1) / 2) * Config.roads.laneWidth;
        const offsetX = -Math.sin(this.angle) * laneOffset;
        const offsetY = Math.cos(this.angle) * laneOffset;

        this.x += offsetX;
        this.y += offsetY;
    }

    /**
     * Handle transition to next road
     */
    handleRoadTransition(roadNetwork) {
        const nextRoad = roadNetwork.getNextRoad(this.currentRoad.id, {
            x: this.x,
            y: this.y
        });

        if (!nextRoad) {
            // No next road, despawn vehicle
            eventBus.emit(Events.VEHICLE_DESPAWNED, { vehicleId: this.id });
            return false;
        }

        // Remove from current road
        roadNetwork.removeVehicleFromRoad(this.currentRoad.id, this);

        // Move to next road
        this.currentRoad = nextRoad;
        this.distanceOnRoad = 0;
        this.lane = Math.min(this.lane, nextRoad.lanes - 1);

        // Add to new road
        roadNetwork.addVehicleToRoad(nextRoad.id, this);

        return true;
    }

    /**
     * Get vehicle state for rendering
     */
    getRenderState() {
        return {
            id: this.id,
            type: this.type,
            x: this.x,
            y: this.y,
            angle: this.angle,
            width: this.width,
            length: this.length,
            color: this.color,
            speed: this.speed,
            brakeLights: this.brakeLights,
            turnSignal: this.turnSignal,
            emergencyLights: this.emergencyLights
        };
    }

    /**
     * Get vehicle metrics
     */
    getMetrics() {
        return {
            id: this.id,
            type: this.type,
            speed: MathUtils.msToKmh(this.speed),
            waitTime: this.waitTime,
            totalDistance: this.totalDistance,
            roadId: this.currentRoad.id
        };
    }
}

export default Vehicle;
