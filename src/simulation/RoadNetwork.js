/**
 * Road Network Management
 * Handles road segments, intersections, and topology
 */

import Config from '../utils/Config.js';
import MathUtils from '../utils/MathUtils.js';

export class RoadNetwork {
    constructor() {
        this.roads = new Map();
        this.intersections = new Map();
        this.initialize();
    }

    /**
     * Initialize road network from configuration
     */
    initialize() {
        // Create road segments
        Config.roads.segments.forEach(segmentConfig => {
            const road = {
                id: segmentConfig.id,
                start: { ...segmentConfig.start },
                end: { ...segmentConfig.end },
                lanes: segmentConfig.lanes,
                direction: segmentConfig.direction,
                speedLimit: Config.roads.defaultSpeedLimit,
                length: MathUtils.distance(
                    segmentConfig.start.x,
                    segmentConfig.start.y,
                    segmentConfig.end.x,
                    segmentConfig.end.y
                ),
                angle: MathUtils.angle(
                    segmentConfig.start.x,
                    segmentConfig.start.y,
                    segmentConfig.end.x,
                    segmentConfig.end.y
                ),
                vehicles: [] // Vehicles currently on this road
            };

            this.roads.set(road.id, road);
        });

        // Create intersections
        Config.roads.intersections.forEach(intersectionConfig => {
            const intersection = {
                id: intersectionConfig.id,
                x: intersectionConfig.x,
                y: intersectionConfig.y,
                roads: intersectionConfig.roads,
                size: Config.roads.intersectionSize,
                queueLengths: {} // Track queue length per road
            };

            // Initialize queue lengths
            intersectionConfig.roads.forEach(roadId => {
                intersection.queueLengths[roadId] = 0;
            });

            this.intersections.set(intersection.id, intersection);
        });
    }

    /**
     * Get road by ID
     */
    getRoad(roadId) {
        return this.roads.get(roadId);
    }

    /**
     * Get intersection by ID
     */
    getIntersection(intersectionId) {
        return this.intersections.get(intersectionId);
    }

    /**
     * Get all roads
     */
    getAllRoads() {
        return Array.from(this.roads.values());
    }

    /**
     * Get all intersections
     */
    getAllIntersections() {
        return Array.from(this.intersections.values());
    }

    /**
     * Find intersection at position
     */
    findIntersectionAt(x, y, tolerance = 30) {
        for (const intersection of this.intersections.values()) {
            const dist = MathUtils.distance(x, y, intersection.x, intersection.y);
            if (dist < tolerance) {
                return intersection;
            }
        }
        return null;
    }

    /**
     * Get next road for vehicle routing
     */
    getNextRoad(currentRoadId, currentPosition) {
        const currentRoad = this.getRoad(currentRoadId);
        if (!currentRoad) return null;

        // Find intersection at end of current road
        const intersection = this.findIntersectionAt(
            currentRoad.end.x,
            currentRoad.end.y
        );

        if (!intersection) return null;

        // Get possible next roads (excluding current road and opposite direction)
        const possibleRoads = intersection.roads.filter(roadId => {
            if (roadId === currentRoadId) return false;

            const road = this.getRoad(roadId);
            if (!road) return false;

            // Check if road starts near this intersection
            const distToStart = MathUtils.distance(
                intersection.x,
                intersection.y,
                road.start.x,
                road.start.y
            );

            return distToStart < 30;
        });

        // Randomly select next road
        if (possibleRoads.length === 0) return null;

        const randomIndex = MathUtils.randomInt(0, possibleRoads.length - 1);
        return this.getRoad(possibleRoads[randomIndex]);
    }

    /**
     * Add vehicle to road
     */
    addVehicleToRoad(roadId, vehicle) {
        const road = this.getRoad(roadId);
        if (road) {
            road.vehicles.push(vehicle);
        }
    }

    /**
     * Remove vehicle from road
     */
    removeVehicleFromRoad(roadId, vehicle) {
        const road = this.getRoad(roadId);
        if (road) {
            const index = road.vehicles.indexOf(vehicle);
            if (index !== -1) {
                road.vehicles.splice(index, 1);
            }
        }
    }

    /**
     * Get vehicles on road sorted by position
     */
    getVehiclesOnRoad(roadId) {
        const road = this.getRoad(roadId);
        if (!road) return [];

        // Sort by distance along road (descending - furthest first)
        return [...road.vehicles].sort((a, b) => b.distanceOnRoad - a.distanceOnRoad);
    }

    /**
     * Update queue lengths at intersections
     */
    updateQueueLengths(vehicles) {
        // Reset all queue lengths
        this.intersections.forEach(intersection => {
            Object.keys(intersection.queueLengths).forEach(roadId => {
                intersection.queueLengths[roadId] = 0;
            });
        });

        // Count stopped vehicles near intersections
        vehicles.forEach(vehicle => {
            if (vehicle.speed < 5) { // Vehicle is stopped or very slow
                const intersection = this.findIntersectionAt(vehicle.x, vehicle.y, 50);
                if (intersection && vehicle.currentRoad) {
                    const roadId = vehicle.currentRoad.id;
                    if (intersection.queueLengths.hasOwnProperty(roadId)) {
                        intersection.queueLengths[roadId]++;
                    }
                }
            }
        });
    }

    /**
     * Get traffic density on road (0-1)
     */
    getRoadDensity(roadId) {
        const road = this.getRoad(roadId);
        if (!road) return 0;

        const vehicleCount = road.vehicles.length;
        const maxVehicles = Math.floor(road.length / 10); // Assume 10m per vehicle minimum

        return Math.min(vehicleCount / maxVehicles, 1);
    }

    /**
     * Get average speed on road
     */
    getRoadAverageSpeed(roadId) {
        const road = this.getRoad(roadId);
        if (!road || road.vehicles.length === 0) return road?.speedLimit || 0;

        const totalSpeed = road.vehicles.reduce((sum, v) => sum + v.speed, 0);
        return totalSpeed / road.vehicles.length;
    }
}

export default RoadNetwork;
