/**
 * Centralized Configuration
 * All simulation parameters, AI settings, and rendering constants
 */

export const Config = {
    // Simulation Parameters
    simulation: {
        targetFPS: 60,
        timeStep: 1 / 60,
        speedMultipliers: [0.5, 1, 2, 3, 5],
        defaultSpeedIndex: 2,

        // Traffic Density Levels (Boosted for immediate visibility)
        densityLevels: {
            low: { spawnInterval: 2000, maxVehicles: 40 },
            medium: { spawnInterval: 1000, maxVehicles: 80 },
            high: { spawnInterval: 500, maxVehicles: 150 }
        }
    },

    // Vehicle Configuration (Enlarged for visual impact)
    vehicles: {
        types: {
            car: {
                width: 10,
                length: 20,
                maxSpeed: 60,
                maxAcceleration: 3.0,
                maxDeceleration: 6.0,
                color: '#4c6ef5',
                spawnProbability: 0.7
            },
            bus: {
                width: 12,
                length: 45,
                maxSpeed: 45,
                maxAcceleration: 1.5,
                maxDeceleration: 3.5,
                color: '#f59f00',
                spawnProbability: 0.15
            },
            truck: {
                width: 12,
                length: 60,
                maxSpeed: 40,
                maxAcceleration: 1.2,
                maxDeceleration: 3.0,
                color: '#495057',
                spawnProbability: 0.1
            },
            emergency: {
                width: 11,
                length: 25,
                maxSpeed: 85,
                maxAcceleration: 4.5,
                maxDeceleration: 7.0,
                color: '#ff6b6b',
                spawnProbability: 0.05
            }
        },

        // Intelligent Driver Model (IDM) parameters (Tuned for closer grouping)
        idm: {
            desiredTimeHeadway: 1.2,
            minSpacing: 4.0,
            comfortableDeceleration: 3.0,
            accelerationExponent: 4
        },

        // Lane changing parameters
        laneChange: {
            politeness: 0.3,
            thresholdAcceleration: 0.1,
            maxSafeBrakingDeceleration: 5.0,
            minGap: 5.0
        }
    },

    // Road Network Configuration (Redesigned for City-Scale)
    roads: {
        laneWidth: 15, // Significantly thicker for visibility
        defaultSpeedLimit: 60,
        intersectionSize: 50, // Larger intersections

        segments: [
            // Major Horizontal Arteries
            { id: 'h1', start: { x: -100, y: 150 }, end: { x: 1200, y: 150 }, lanes: 3, direction: 'east' },
            { id: 'h1r', start: { x: 1200, y: 180 }, end: { x: -100, y: 180 }, lanes: 3, direction: 'west' },

            { id: 'h2', start: { x: -100, y: 450 }, end: { x: 1200, y: 450 }, lanes: 3, direction: 'east' },
            { id: 'h2r', start: { x: 1200, y: 480 }, end: { x: -100, y: 480 }, lanes: 3, direction: 'west' },

            // Major Vertical Arteries
            { id: 'v1', start: { x: 300, y: -100 }, end: { x: 300, y: 900 }, lanes: 3, direction: 'south' },
            { id: 'v1r', start: { x: 330, y: 900 }, end: { x: 330, y: -100 }, lanes: 3, direction: 'north' },

            { id: 'v2', start: { x: 800, y: -100 }, end: { x: 800, y: 900 }, lanes: 3, direction: 'south' },
            { id: 'v2r', start: { x: 830, y: 900 }, end: { x: 830, y: -100 }, lanes: 3, direction: 'north' }
        ],

        intersections: [
            { id: 'i1', x: 315, y: 165, roads: ['h1', 'h1r', 'v1', 'v1r'] },
            { id: 'i2', x: 815, y: 165, roads: ['h1', 'h1r', 'v2', 'v2r'] },
            { id: 'i3', x: 315, y: 465, roads: ['h2', 'h2r', 'v1', 'v1r'] },
            { id: 'i4', x: 815, y: 465, roads: ['h2', 'h2r', 'v2', 'v2r'] }
        ],

        // Entry points for spawner
        entryPoints: ['h1', 'h2', 'v1', 'v2', 'h1r', 'h2r', 'v1r', 'v2r']
    },

    // Traffic Signal Configuration
    signals: {
        defaultCycleDuration: 40, // Faster cycles for more movement
        yellowDuration: 3,
        minGreenDuration: 10,
        maxGreenDuration: 30,

        phases: {
            northSouth: ['v1', 'v1r', 'v2', 'v2r'],
            eastWest: ['h1', 'h1r', 'h2', 'h2r']
        }
    },

    // AI Algorithm Parameters
    ai: {
        webster: {
            lostTimePerPhase: 3,
            saturationFlowRate: 2000,
            updateInterval: 15000
        },

        congestion: {
            densityThresholds: {
                low: 0.2,
                medium: 0.4,
                high: 0.6,
                critical: 0.8
            },
            queueLengthThreshold: 5,
            speedThreshold: 25
        },

        // Pattern Analysis
        patterns: {
            windowSize: 60, // seconds of data
            movingAverageWindow: 10, // data points
            peakHourThreshold: 0.7 // 70% of max capacity
        },

        // Predictive Model
        prediction: {
            horizonMinutes: 10,
            confidenceThreshold: 0.6,
            historicalDataPoints: 100
        }
    },

    // Rendering Configuration
    rendering: {
        // Canvas settings
        canvas: {
            width: 800,
            height: 600,
            scale: 1.0
        },

        // Colors (theme-aware, will be overridden by CSS variables)
        colors: {
            road: '#6c757d',
            lane: '#ffffff',
            intersection: '#495057',
            grass: '#51cf66'
        },

        // Heatmap
        heatmap: {
            gridSize: 20, // pixels
            colorStops: [
                { density: 0, color: 'rgba(81, 207, 102, 0.3)' }, // green
                { density: 0.3, color: 'rgba(255, 212, 59, 0.4)' }, // yellow
                { density: 0.6, color: 'rgba(255, 140, 66, 0.5)' }, // orange
                { density: 0.85, color: 'rgba(255, 107, 107, 0.6)' } // red
            ]
        },

        // Vehicle rendering
        vehicleDetails: {
            showBrakeLights: true,
            showTurnSignals: true,
            showEmergencyLights: true
        }
    },

    // Analytics Configuration
    analytics: {
        updateInterval: 500, // milliseconds
        chartDataPoints: 60, // number of points to display
        metricsToTrack: [
            'vehicleCount',
            'averageSpeed',
            'averageWaitTime',
            'trafficDensity',
            'congestionLevel'
        ]
    }
};

export default Config;
