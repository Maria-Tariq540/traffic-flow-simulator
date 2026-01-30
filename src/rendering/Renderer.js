/**
 * Main Renderer
 * Canvas rendering engine with layer-based rendering
 */

import Config from '../utils/Config.js';

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Viewport settings
        this.camera = {
            x: 0,
            y: 0,
            zoom: 1.0
        };

        // Theme colors (will be updated from CSS variables)
        this.colors = {
            background: '#ffffff',
            road: '#6c757d',
            lane: '#ffffff',
            grass: '#51cf66'
        };

        this.setupCanvas();
        this.updateThemeColors();
    }

    /**
     * Setup canvas with proper sizing
     */
    setupCanvas() {
        const updateSize = () => {
            const rect = this.canvas.getBoundingClientRect();
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
        };

        updateSize();
        window.addEventListener('resize', updateSize);
    }

    /**
     * Update colors from CSS variables
     */
    updateThemeColors() {
        const root = document.documentElement;
        const style = getComputedStyle(root);

        this.colors.background = style.getPropertyValue('--canvas-bg').trim();
        this.colors.road = style.getPropertyValue('--canvas-road').trim();
        this.colors.lane = style.getPropertyValue('--canvas-lane').trim();
    }

    /**
     * Clear canvas
     */
    clear() {
        this.ctx.fillStyle = this.colors.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Begin rendering frame
     */
    beginFrame() {
        this.ctx.save();
        this.clear();

        // Apply camera transform
        this.ctx.translate(this.camera.x, this.camera.y);
        this.ctx.scale(this.camera.zoom, this.camera.zoom);
    }

    /**
     * End rendering frame
     */
    endFrame() {
        this.ctx.restore();
    }

    /**
     * Get canvas context
     */
    getContext() {
        return this.ctx;
    }

    /**
     * Get canvas dimensions
     */
    getDimensions() {
        return {
            width: this.canvas.width,
            height: this.canvas.height
        };
    }

    /**
     * Set camera position
     */
    setCamera(x, y, zoom = 1.0) {
        this.camera.x = x;
        this.camera.y = y;
        this.camera.zoom = zoom;
    }

    /**
     * World to screen coordinates
     */
    worldToScreen(x, y) {
        return {
            x: (x * this.camera.zoom) + this.camera.x,
            y: (y * this.camera.zoom) + this.camera.y
        };
    }

    /**
     * Screen to world coordinates
     */
    screenToWorld(x, y) {
        return {
            x: (x - this.camera.x) / this.camera.zoom,
            y: (y - this.camera.y) / this.camera.zoom
        };
    }
}

export default Renderer;
