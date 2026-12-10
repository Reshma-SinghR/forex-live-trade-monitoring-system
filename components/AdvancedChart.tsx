import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, CandlestickData, CandlestickSeries, LineStyle, IPriceLine } from 'lightweight-charts';

interface AdvancedChartProps {
    data: CandlestickData[];
    colors?: {
        backgroundColor?: string;
        textColor?: string;
        upColor?: string;
        downColor?: string;
        wickUpColor?: string;
        wickDownColor?: string;
    };
    width?: number;
    height?: number;
    entryPrice?: number;
    stopLoss?: number;
    takeProfit?: number;
}

export const AdvancedChart: React.FC<AdvancedChartProps> = ({ 
    data, 
    colors = {
        backgroundColor: 'transparent',
        textColor: '#9ca3af',
        upColor: '#22c55e',
        downColor: '#ef4444',
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444',
    },
    width = 0,
    height = 400,
    entryPrice,
    stopLoss,
    takeProfit
}) => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
    
    // Store lines to remove them if needed
    const entryLineRef = useRef<IPriceLine | null>(null);
    const slLineRef = useRef<IPriceLine | null>(null);
    const tpLineRef = useRef<IPriceLine | null>(null);

    useEffect(() => {
        if (!chartContainerRef.current) return;
        
        const handleResize = () => {
            if (chartContainerRef.current && chartRef.current) {
                chartRef.current.applyOptions({ 
                    width: chartContainerRef.current.clientWidth 
                });
            }
        };

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: colors.backgroundColor || 'transparent' },
                textColor: colors.textColor,
            },
            grid: {
                vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
                horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
            },
            width: chartContainerRef.current.clientWidth,
            height: height,
            timeScale: {
                timeVisible: true,
                secondsVisible: false,
                borderColor: 'rgba(255,255,255,0.1)',
            },
            rightPriceScale: {
                borderColor: 'rgba(255,255,255,0.1)',
            }
        });
        
        chartRef.current = chart;

        const candlestickSeries = chart.addSeries(CandlestickSeries, {
            upColor: colors.upColor,
            downColor: colors.downColor,
            borderVisible: false,
            wickUpColor: colors.wickUpColor,
            wickDownColor: colors.wickDownColor,
        });
        
        seriesRef.current = candlestickSeries;

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [colors, height]);

    // Data effect
    useEffect(() => {
        if (seriesRef.current && data && data.length > 0) {
            try {
                // Ensure times are valid integers before setting
                const safeData = data.map(d => ({
                    ...d,
                    time: (typeof d.time === 'number' ? Math.floor(d.time) : d.time) as any
                }));
                seriesRef.current.setData(safeData);
            } catch (error) {
                console.error("AdvancedChart setData error:", error);
            }
        }
    }, [data]);
    
    // Lines effect
    useEffect(() => {
        if (!seriesRef.current) return;
        const series = seriesRef.current;
        
        if (entryLineRef.current) series.removePriceLine(entryLineRef.current);
        if (slLineRef.current) series.removePriceLine(slLineRef.current);
        if (tpLineRef.current) series.removePriceLine(tpLineRef.current);
        
        entryLineRef.current = null;
        slLineRef.current = null;
        tpLineRef.current = null;
        
        try {
            if (entryPrice && entryPrice > 0) {
                entryLineRef.current = series.createPriceLine({
                    price: entryPrice,
                    color: '#38bdf8',
                    lineWidth: 2,
                    lineStyle: LineStyle.Dashed,
                    axisLabelVisible: true,
                    title: 'ENTRY',
                });
            }
            if (stopLoss && stopLoss > 0) {
                slLineRef.current = series.createPriceLine({
                    price: stopLoss,
                    color: '#f43f5e',
                    lineWidth: 2,
                    lineStyle: LineStyle.Dashed,
                    axisLabelVisible: true,
                    title: 'SL',
                });
            }
            if (takeProfit && takeProfit > 0) {
                tpLineRef.current = series.createPriceLine({
                    price: takeProfit,
                    color: '#10b981',
                    lineWidth: 2,
                    lineStyle: LineStyle.Dashed,
                    axisLabelVisible: true,
                    title: 'TP',
                });
            }
        } catch (error) {
             console.error("AdvancedChart createPriceLine error:", error);
        }
    }, [entryPrice, stopLoss, takeProfit]);

    return (
        <div ref={chartContainerRef} className="w-full h-full relative" />
    );
};
