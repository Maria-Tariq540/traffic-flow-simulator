/**
 * Heatmap Renderer
 * Renders traffic congestion heatmap overlay
 */

import Config from '../utils/Config.js';
import MathUtils from '../utils/MathUtils.js';

export class HeatmapRenderer {
    constructor(renderer) {
        this.renderer = renderer;
        this.ctx = renderer.getContext();
        this.enabled = false;
        this.gridSize = Config.rendering.heatmap.gridSize;
        this.colorStops = Config.rendering.heatmap.colorStops;
    }

    /**
     * Enable heatmap
     */
    enable() {
        this.enabled = true;
    }

    /**
     * Disable heatmap
     */
    disable() {
        this.enabled = false;
    }

    /**
     * Toggle heatmap
     */
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    /**
     * Render heatmap overlay
     */
    render(roadNetwork, vehicles) {
        if (!this.enabled) return;

        const ctx = this.ctx;
        const dims = this.renderer.getDimensions();

        ctx.save();

        // Create density grid
        const densityGrid = this.createDensityGrid(roadNetwork, vehicles, dims);

        // Render grid cells
        this.renderGrid(densityGrid);

        ctx.restore();
    }

    /**
     * Create density grid
     */
    createDensityGrid(roadNetwork, vehicles, dims) {
        const cols = Math.ceil(dims.width / this.gridSize);
        const rows = Math.ceil(dims.height / this.gridSize);

        const grid = [];

        for (let row = 0; row < rows; row++) {
            grid[row] = [];
            for (let col = 0; col < cols; col++) {
                const x = col * this.gridSize;
                const y = row * this.gridSize;

                // Calculate density at this grid cell
                const density = this.calculateCellDensity(x, y, vehicles);
                grid[row][col] = density;
            }
        }

        return grid;
    }

    /**
     * Calculate density at grid cell
     */
    calculateCellDensity(x, y, vehicles) {
        const radius = this.gridSize * 1.5;
        let count = 0;

        // Count vehicles within radius
        vehicles.forEach(vehicle => {
            const dist = MathUtils.distance(x, y, vehicle.x, vehicle.y);
            if (dist < radius) {
                // Weight by proximity
                const weight = 1 - (dist / radius);
                count += weight;
            }
        });

        // Normalize to 0-1 range
        const maxVehicles = 5; // Expected max vehicles in cell
        return Math.min(count / maxVehicles, 1);
    }

    /**
     * Render density grid
     */
    renderGrid(grid) {
        const ctx = this.ctx;

        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[row].length; col++) {
                const density = grid[row][col];

                if (density > 0.05) { // Only render cells with some density
                    const x = col * this.gridSize;
                    const y = row * this.gridSize;

                    const color = this.getDensityColor(density);

                    ctx.fillStyle = color;
                    ctx.fillRect(x, y, this.gridSize, this.gridSize);
                }
            }
        }
    }

    /**
     * Get color for density value
     */
    getDensityColor(density) {
        // Find appropriate color stops
        for (let i = 0; i < this.colorStops.length - 1; i++) {
            const stop1 = this.colorStops[i];
            const stop2 = this.colorStops[i + 1];

            if (density >= stop1.density && density <= stop2.density) {
                // Interpolate between color stops
                const t = (density - stop1.density) / (stop2.density - stop1.density);
                return MathUtils.interpolateColor(stop1.color, stop2.color, t);
            }
        }

        // Return highest color if density exceeds all stops
        return this.colorStops[this.colorStops.length - 1].color;
    }
}

export default HeatmapRenderer;
