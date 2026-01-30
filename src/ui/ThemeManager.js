/**
 * Theme Manager
 * Manages dark/light theme switching with smooth transitions
 */

import { eventBus, Events } from '../utils/EventBus.js';

export class ThemeManager {
    constructor() {
        this.currentTheme = this.loadTheme();
        this.applyTheme(this.currentTheme, false);
        this.setupToggleButton();
    }

    /**
     * Load theme from localStorage
     */
    loadTheme() {
        const saved = localStorage.getItem('traffic-sim-theme');
        return saved || 'light';
    }

    /**
     * Save theme to localStorage
     */
    saveTheme(theme) {
        localStorage.setItem('traffic-sim-theme', theme);
    }

    /**
     * Apply theme
     */
    applyTheme(theme, animate = true) {
        const root = document.documentElement;

        if (!animate) {
            root.classList.add('no-transition');
        }

        root.setAttribute('data-theme', theme);
        this.currentTheme = theme;
        this.saveTheme(theme);

        if (!animate) {
            // Force reflow
            root.offsetHeight;
            root.classList.remove('no-transition');
        }

        eventBus.emit(Events.THEME_CHANGED, { theme });
    }

    /**
     * Toggle theme
     */
    toggle() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme, true);
    }

    /**
     * Setup toggle button
     */
    setupToggleButton() {
        const toggleBtn = document.getElementById('themeToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                this.toggle();
            });
        }
    }

    /**
     * Get current theme
     */
    getTheme() {
        return this.currentTheme;
    }
}

export default ThemeManager;
