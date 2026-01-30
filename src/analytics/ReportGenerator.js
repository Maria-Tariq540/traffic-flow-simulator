/**
 * Report Generator
 * Generates downloadable simulation reports
 */

export class ReportGenerator {
    /**
     * Generate CSV report
     */
    static generateCSV(dataCollector, simulationEngine) {
        const summary = dataCollector.getSummary();
        const historicalData = dataCollector.getHistoricalData();

        let csv = 'Traffic Flow Simulation Report\n';
        csv += `Generated: ${new Date().toLocaleString()}\n\n`;

        // Summary statistics
        csv += 'Summary Statistics\n';
        csv += `Total Data Points,${summary.totalDataPoints}\n`;
        csv += `Average Vehicle Count,${summary.avgVehicleCount.toFixed(2)}\n`;
        csv += `Max Vehicle Count,${summary.maxVehicleCount}\n`;
        csv += `Average Speed (km/h),${summary.avgSpeed.toFixed(2)}\n`;
        csv += `Average Wait Time (s),${summary.avgWaitTime.toFixed(2)}\n`;
        csv += `Average Density,${summary.avgDensity.toFixed(4)}\n\n`;

        // Historical data
        csv += 'Historical Data\n';
        csv += 'Time,Vehicle Count,Avg Speed,Avg Wait Time,Traffic Density,Congestion Level\n';

        for (let i = 0; i < historicalData.vehicleCount.length; i++) {
            csv += `${i},`;
            csv += `${historicalData.vehicleCount[i]},`;
            csv += `${historicalData.avgSpeed[i]},`;
            csv += `${historicalData.avgWaitTime[i]},`;
            csv += `${historicalData.trafficDensity[i].toFixed(4)},`;
            csv += `${historicalData.congestionLevel[i]}\n`;
        }

        return csv;
    }

    /**
     * Download CSV report
     */
    static downloadCSV(dataCollector, simulationEngine) {
        const csv = this.generateCSV(dataCollector, simulationEngine);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `traffic-simulation-report-${Date.now()}.csv`;
        link.click();

        URL.revokeObjectURL(url);
    }

    /**
     * Generate text report
     */
    static generateTextReport(dataCollector, simulationEngine) {
        const summary = dataCollector.getSummary();
        const currentMetrics = dataCollector.getCurrentMetrics();

        let report = '═══════════════════════════════════════\n';
        report += '   TRAFFIC FLOW SIMULATION REPORT\n';
        report += '═══════════════════════════════════════\n\n';

        report += `Generated: ${new Date().toLocaleString()}\n\n`;

        report += '─── Current Status ───\n';
        report += `Vehicle Count: ${currentMetrics.vehicleCount}\n`;
        report += `Average Speed: ${currentMetrics.avgSpeed} km/h\n`;
        report += `Average Wait Time: ${currentMetrics.avgWaitTime} seconds\n`;
        report += `Traffic Density: ${(currentMetrics.trafficDensity * 100).toFixed(2)}%\n`;
        report += `Congestion Level: ${currentMetrics.congestionLevel.toUpperCase()}\n\n`;

        report += '─── Summary Statistics ───\n';
        report += `Data Points Collected: ${summary.totalDataPoints}\n`;
        report += `Average Vehicle Count: ${summary.avgVehicleCount.toFixed(2)}\n`;
        report += `Peak Vehicle Count: ${summary.maxVehicleCount}\n`;
        report += `Average Speed: ${summary.avgSpeed.toFixed(2)} km/h\n`;
        report += `Average Wait Time: ${summary.avgWaitTime.toFixed(2)} seconds\n`;
        report += `Average Density: ${(summary.avgDensity * 100).toFixed(2)}%\n\n`;

        report += '═══════════════════════════════════════\n';

        return report;
    }
}

export default ReportGenerator;
