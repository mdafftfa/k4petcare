import type { ApexAxisChartSeries, ApexOptions } from 'apexcharts';
import ApexCharts from 'apexcharts';
import { useEffect, useRef } from 'react';

type ApexChartProps = {
    type: 'area' | 'bar';
    height: number;
    options: ApexOptions;
    series: ApexAxisChartSeries;
};

/**
 * Pembungkus tipis ApexCharts untuk React. Dipakai langsung (tanpa
 * `react-apexcharts`) agar hanya ada satu salinan React di bundle.
 */
export function ApexChart({ type, height, options, series }: ApexChartProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<ApexCharts | null>(null);
    const skipUpdateRef = useRef(true);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const chart = new ApexCharts(container, {
            ...options,
            chart: { ...options.chart, type, height },
            series,
        });
        chartRef.current = chart;
        chart.render();

        return () => {
            chartRef.current = null;
            chart.destroy();
        };
        // Opsi awal cukup dipakai saat mount; perubahan ditangani effect kedua.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (skipUpdateRef.current) {
            skipUpdateRef.current = false;
            return;
        }

        const chart = chartRef.current;
        if (!chart) return;

        chart.updateOptions({
            ...options,
            chart: { ...options.chart, type, height },
        });
        chart.updateSeries(series);
    }, [height, options, series, type]);

    return <div ref={containerRef} />;
}
