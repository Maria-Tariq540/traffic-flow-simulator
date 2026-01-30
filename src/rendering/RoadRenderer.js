/**
 * Road Renderer
 * Renders road network with lanes and intersections
 */

import Config from '../utils/Config.js';

export class RoadRenderer {
    constructor(renderer) {
        this.renderer = renderer;
        this.ctx = renderer.getContext();
    }

    /**
     * Render entire road network
     */
    render(roadNetwork) {
        // Render roads
        roadNetwork.getAllRoads().forEach(road => {
            this.renderRoad(road);
        });

        // Render intersections
        roadNetwork.getAllIntersections().forEach(intersection => {
            this.renderIntersection(intersection);
        });
    }

    /**
   * Render a single road
   */
    renderRoad(road) {
        const ctx = this.ctx;
        const laneWidth = Config.roads.laneWidth;
        const totalWidth = laneWidth * road.lanes;

        // Draw road surface (high contrast)
        ctx.save();
        ctx.strokeStyle = this.renderer.colors.road;
        ctx.lineWidth = totalWidth;
        ctx.lineCap = 'butt';

        ctx.beginPath();
        ctx.moveTo(road.start.x, road.start.y);
        ctx.lineTo(road.end.x, road.end.y);
        ctx.stroke();

        // Draw road shoulders
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.lineWidth = 2;
        const offset = totalWidth / 2;
        const ang = road.angle;
        const dx = -Math.sin(ang) * offset;
        const dy = Math.cos(ang) * offset;

        ctx.beginPath();
        ctx.moveTo(road.start.x + dx, road.start.y + dy);
        ctx.lineTo(road.end.x + dx, road.end.y + dy);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(road.start.x - dx, road.start.y - dy);
        ctx.lineTo(road.end.x - dx, road.end.y - dy);
        ctx.stroke();

        // Draw lane markings
        this.renderLaneMarkings(road);

        // Draw Stop Line at intersections
        this.renderStopLine(road);

        ctx.restore();
    }

    /**
     * Render stop lines at the end of roads
     */
    renderStopLine(road) {
        const ctx = this.ctx;
        const laneWidth = Config.roads.laneWidth;
        const totalWidth = laneWidth * road.lanes;
        const ang = road.angle;

        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;

        const dx = -Math.sin(ang) * (totalWidth / 2);
        const dy = Math.cos(ang) * (totalWidth / 2);

        // Small offset from exact end to look more realistic
        const margin = 10;
        const stopX = road.end.x - Math.cos(ang) * margin;
        const stopY = road.end.y - Math.sin(ang) * margin;

        ctx.beginPath();
        ctx.moveTo(stopX + dx, stopY + dy);
        ctx.lineTo(stopX - dx, stopY - dy);
        ctx.stroke();
        ctx.restore();
    }

    /**
     * Render lane markings
     */
    renderLaneMarkings(road) {
        const ctx = this.ctx;
        const laneWidth = Config.roads.laneWidth;

        if (road.lanes <= 1) return;

        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([10, 15]);

        for (let i = 1; i < road.lanes; i++) {
            const offset = (i - road.lanes / 2) * laneWidth;
            const offsetX = -Math.sin(road.angle) * offset;
            const offsetY = Math.cos(road.angle) * offset;

            ctx.beginPath();
            ctx.moveTo(road.start.x + offsetX, road.start.y + offsetY);
            ctx.lineTo(road.end.x + offsetX, road.end.y + offsetY);
            ctx.stroke();
        }

        ctx.restore();
    }

    /**
     * Render intersection
     */
    renderIntersection(intersection) {
        const ctx = this.ctx;
        const size = Config.roads.intersectionSize;

        ctx.save();
        ctx.fillStyle = this.renderer.colors.road;

        // Draw intersection as a square
        ctx.fillRect(
            intersection.x - size / 2,
            intersection.y - size / 2,
            size,
            size
        );

        ctx.restore();
    }

    /**
     * Update theme colors
     */
    updateColors() {
        this.renderer.updateThemeColors();
    }
}

export default RoadRenderer;
