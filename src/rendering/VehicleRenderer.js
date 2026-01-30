/**
 * Vehicle Renderer
 * Renders vehicles with visual details (brake lights, turn signals, etc.)
 */

import Config from '../utils/Config.js';

export class VehicleRenderer {
    constructor(renderer) {
        this.renderer = renderer;
        this.ctx = renderer.getContext();
    }

    /**
     * Render all vehicles
     */
    render(vehicles) {
        vehicles.forEach(vehicleState => {
            this.renderVehicle(vehicleState);
        });
    }

    /**
     * Render a single vehicle
     */
    renderVehicle(state) {
        const ctx = this.ctx;

        ctx.save();

        // Translate to vehicle position
        ctx.translate(state.x, state.y);
        ctx.rotate(state.angle);

        // Draw vehicle body
        this.drawVehicleBody(state);

        // Draw brake lights
        if (state.brakeLights && Config.rendering.vehicleDetails.showBrakeLights) {
            this.drawBrakeLights(state);
        }

        // Draw emergency lights
        if (state.emergencyLights && Config.rendering.vehicleDetails.showEmergencyLights) {
            this.drawEmergencyLights(state);
        }

        ctx.restore();
    }

    /**
   * Draw vehicle body
   */
    drawVehicleBody(state) {
        const ctx = this.ctx;
        const halfLength = state.length / 2;
        const halfWidth = state.width / 2;

        // Shadow for depth
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(-halfLength + 2, -halfWidth + 2, state.length, state.width);

        // Main body
        ctx.fillStyle = state.color;
        // Rounded rectangles for vehicles
        this.roundRect(ctx, -halfLength, -halfWidth, state.length, state.width, 3, true, true);

        // Windshield / Windows (Visual differentiation)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        const windshieldX = halfLength * 0.4;
        const windshieldW = halfLength * 0.3;
        ctx.fillRect(windshieldX, -halfWidth + 2, windshieldW, state.width - 4);

        // Front details (Headlights)
        ctx.fillStyle = '#ffffcc';
        ctx.fillRect(halfLength - 2, -halfWidth + 1, 2, 3);
        ctx.fillRect(halfLength - 2, halfWidth - 4, 2, 3);
    }

    /**
     * Helper for rounded rectangles
     */
    roundRect(ctx, x, y, width, height, radius, fill, stroke) {
        if (typeof radius === 'undefined') radius = 5;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        if (fill) ctx.fill();
        if (stroke) ctx.stroke();
    }

    /**
     * Draw brake lights (Larger and glowing)
     */
    drawBrakeLights(state) {
        const ctx = this.ctx;
        const halfLength = state.length / 2;
        const halfWidth = state.width / 2;

        ctx.fillStyle = '#ff3333';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff0000';

        ctx.fillRect(-halfLength - 1, -halfWidth + 1, 3, 4);
        ctx.fillRect(-halfLength - 1, halfWidth - 5, 3, 4);

        ctx.shadowBlur = 0;
    }

    /**
     * Draw emergency lights
     */
    drawEmergencyLights(state) {
        const ctx = this.ctx;
        const halfWidth = state.width / 2;

        // Animated flashing effect
        const flash = Math.floor(Date.now() / 200) % 2 === 0;

        if (flash) {
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(0, -halfWidth - 0.5, 0.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#0000ff';
            ctx.beginPath();
            ctx.arc(0, halfWidth + 0.5, 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /**
     * Lighten a color
     */
    lightenColor(color, percent) {
        // Simple color lightening (works for hex colors)
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;

        return '#' + (
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
        ).toString(16).slice(1);
    }
}

export default VehicleRenderer;
