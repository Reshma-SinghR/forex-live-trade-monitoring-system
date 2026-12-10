import React, { useState, useEffect, useMemo } from 'react';
import { safeStorage, safeSession } from '../services/storage';

import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, TrendingUp, Activity, Target, PlayCircle, Globe, ArrowRightLeft, Hash, 
  Zap, ArrowDownUp, Clock, ShieldCheck, BrainCircuit, Landmark, Scale, FileText, 
  ShieldAlert, Coins, Eye, Network, Compass, BarChart3, LineChart, Calculator, 
  Layers, Search, X, CheckCircle2, ChevronRight, Info, ExternalLink, Brain, 
  Sparkles, MessageSquare, StickyNote, Play, RotateCcw, Award, Trophy, Users,
  Calendar, ArrowLeftRight, LayoutDashboard, Gamepad2, Moon, Sun, CheckSquare,
  TrendingDown, DollarSign, Percent, AlertTriangle, Star, ChevronLeft, ChevronDown
} from 'lucide-react';

import { createChart, ColorType, IChartApi, LineStyle, CandlestickSeries, LineSeries, HistogramSeries, createSeriesMarkers } from 'lightweight-charts';
import { Course } from '../types';
import { investopediaGlossary, babyPipsModules } from '../src/data/libraryData';

const tradingCourses: Course[] = [
  {
    id: 'forex-101',
    title: 'Forex Basics',
    description: 'Master the fundamentals of the foreign exchange market.',
    icon: 'Globe',
    modules: [
      {
        title: 'Introduction to Forex',
        content: 'Forex is the global marketplace for trading currencies...',
        quiz: [
          {
            question: 'What is the primary purpose of the Forex market?',
            options: ['Trading stocks', 'Buying and selling currencies', 'Trading commodities', 'Crypto mining'],
            correctAnswer: 1,
            explanation: 'Forex is the global marketplace for buying and selling currencies.'
          }
        ]
      }
    ]
  }
];

interface LibraryItem {
  title: string;
  content: string;
  howToUse?: string;
  icon?: any;
  image: string;
  videoUrl?: string;
  chartExample?: string;
  category: string;
  details?: string[];
  masteryCount?: number;
  hasAudio?: boolean;
  caseStudy?: {
    title: string;
    description: string;
    result: string;
  };
  tradingViewSymbol?: string;
  studies?: string[];
  hasCalculator?: boolean;
  checklist?: string[];
  mockIndicator?: 
    | 'sma' | 'ema' | 'rsi' | 'macd' | 'bb' | 'fibo' | 'atr' | 'smc' | 'pa' | 'sn' | 'br'
    | 'vwap' | 'ichimoku' | 'supertrend' | 'psar' | 'stoch' | 'adx' | 'cci' | 'obv' | 'cmf' | 'keltner' 
    | 'donchian' | 'vp' | 'pivot' | 'zigzag' | 'tema' | 'wma' | 'hull' | 'coppock' | 'ao' | 'wpr'
    | 'doji' | 'hammer' | 'shooting_star' | 'morning_star' | 'evening_star' | 'bullish_engulfing' 
    | 'bearish_engulfing' | 'harami' | 'piercing_line' | 'dark_cloud_cover' | 'tweezer_tops' 
    | 'tweezer_bottoms' | 'marubozu' | 'spinning_top' | 'three_white_soldiers' | 'three_black_crows'
    | 'head_shoulders' | 'double_top' | 'double_bottom' | 'triple_top' | 'triple_bottom' 
    | 'rising_wedge' | 'falling_wedge' | 'bull_flag' | 'bear_flag' | 'pennant' 
    | 'sym_triangle' | 'asc_triangle' | 'desc_triangle' | 'cup_handle';
}

const MockTradingViewChart = React.memo(({ type, className, height = 650, isDarkMode = true }: { type?: LibraryItem['mockIndicator'], className?: string, height?: number, isDarkMode?: boolean }) => {
  const chartContainerRef = React.useRef<HTMLDivElement>(null);
  const chartRef = React.useRef<IChartApi | null>(null);

  // Fix 1: Stable Data Generation (4hr Timeframe)
  const chartData = useMemo(() => {
    const data = [];
    let price = 100;
    const now = new Date();
    const dataPoints = 500; // More points for 4hr view
    for (let i = 0; i < dataPoints; i++) {
      // 4-hour intervals (4 * 60 * 60 * 1000)
      const timestamp = Math.floor((now.getTime() - (dataPoints - i) * 4 * 60 * 60 * 1000) / 1000);
      const volati = 2 + Math.sin(i / 15) * 1.5;
      const open = price + (Math.random() - 0.5) * volati;
      const close = open + (Math.random() - 0.5) * volati;
      const high = Math.max(open, close) + Math.random() * volati;
      const low = Math.min(open, close) - Math.random() * volati;
      data.push({ time: timestamp as any, open, high, low, close });
      price = close;
    }
    return data;
  }, []);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const container = chartContainerRef.current;

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.VerticalGradient, topColor: isDarkMode ? '#131722' : '#ffffff', bottomColor: isDarkMode ? '#0a0a0a' : '#f3f4f6' },
        textColor: isDarkMode ? '#9CA3AF' : '#4B5563',
        fontSize: 12,
        fontFamily: 'Inter, sans-serif',
      },
      grid: {
        vertLines: { color: isDarkMode ? 'rgba(42, 46, 57, 0.2)' : 'rgba(229, 231, 235, 0.5)' },
        horzLines: { color: isDarkMode ? 'rgba(42, 46, 57, 0.2)' : 'rgba(229, 231, 235, 0.5)' },
      },
      width: container.clientWidth,
      height: height,
      timeScale: {
        borderColor: isDarkMode ? 'rgba(197, 203, 206, 0.2)' : 'rgba(209, 213, 219, 0.5)',
        timeVisible: true,
        barSpacing: 10,
        rightOffset: 20,
      },
      // Fix 2: Better Price Scale Config
      rightPriceScale: {
        borderColor: isDarkMode ? 'rgba(197, 203, 206, 0.2)' : 'rgba(209, 213, 219, 0.5)',
        scaleMargins: { top: 0.1, bottom: 0.2 },
        autoScale: true,
      },
      handleScroll: { 
        mouseWheel: true, 
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },
      handleScale: { 
        mouseWheel: true, 
        axisPressedMouseMove: {
          time: true,
          price: true,
        },
        axisDoubleClickReset: {
          time: true,
          price: true,
        },
      },
      kineticScroll: { touch: true, mouse: true },
      crosshair: {
        mode: 0,
        vertLine: { color: 'rgba(224, 227, 235, 0.3)', labelVisible: true, labelBackgroundColor: '#2962FF' },
        horzLine: { color: 'rgba(224, 227, 235, 0.3)', labelVisible: true, labelBackgroundColor: '#2962FF' },
      },
    }) as any;

    chartRef.current = chart;

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
      priceLineVisible: true,
      lastValueVisible: true,
    });

    candlestickSeries.setData(chartData);
    chart.timeScale().fitContent();

    // Fix 3: Separate Scaling for Oscillators (Prevents squashing price)
    if (type === 'sma' || type === 'ema') {
      const maSeries = chart.addSeries(LineSeries, {
        color: type === 'sma' ? '#2962FF' : '#FF6D00',
        lineWidth: 2,
        title: type.toUpperCase(),
      });

      const period = 20;
      const maData = chartData.map((d, i) => {
        if (i < period) return null;
        const slice = chartData.slice(i - period, i);
        const avg = slice.reduce((acc, curr) => acc + curr.close, 0) / period;
        return { time: d.time, value: avg };
      }).filter((d): d is { time: string, value: number } => d !== null);
      maSeries.setData(maData);
    } else if (type === 'rsi') {
      const rsiSeries = chart.addSeries(LineSeries, {
        color: '#fbc02d',
        lineWidth: 2,
        title: 'RSI',
        priceScaleId: 'rsi',
      });

      chart.priceScale('rsi').applyOptions({
        scaleMargins: { top: 0.8, bottom: 0 },
      });

      const rsiData = chartData.map((d, i) => ({
        time: d.time,
        value: 50 + Math.sin(i / 15) * 20 + (Math.random() - 0.5) * 10
      }));
      rsiSeries.setData(rsiData);
    } else if (type === 'macd') {
      const macdSeries = chart.addSeries(LineSeries, {
        color: '#2196f3',
        lineWidth: 2,
        title: 'MACD',
        priceScaleId: 'macd',
      });

      chart.priceScale('macd').applyOptions({
        scaleMargins: { top: 0.8, bottom: 0 },
      });

      const macdData = chartData.map((d, i) => ({
        time: d.time,
        value: Math.sin(i / 20) * 10
      }));
      macdSeries.setData(macdData);
    } else if (type === 'bb') {
      const mid = chart.addSeries(LineSeries, { color: 'rgba(41, 98, 255, 0.5)', lineWidth: 1, title: 'BB Mid' });
      const upper = chart.addSeries(LineSeries, { color: '#2962FF', lineWidth: 1, title: 'BB Upper' });
      const lower = chart.addSeries(LineSeries, { color: '#2962FF', lineWidth: 1, title: 'BB Lower' });
      
      const bbData = chartData.map((d, i) => {
        const period = 20;
        if (i < period) return null;
        const slice = chartData.slice(i - period, i);
        const avg = slice.reduce((acc, curr) => acc + curr.close, 0) / period;
        const stdDev = Math.sqrt(slice.reduce((acc, curr) => acc + Math.pow(curr.close - avg, 2), 0) / period);
        return { time: d.time, mid: avg, upper: avg + stdDev * 2, lower: avg - stdDev * 2 };
      }).filter(d => d !== null);
      
      mid.setData(bbData.map(d => ({ time: d.time, value: d.mid })));
      upper.setData(bbData.map(d => ({ time: d.time, value: d.upper })));
      lower.setData(bbData.map(d => ({ time: d.time, value: d.lower })));
    } else if (type === 'atr') {
      const atrSeries = chart.addSeries(LineSeries, { color: '#ef5350', lineWidth: 2, title: 'ATR', priceScaleId: 'atr' });
      chart.priceScale('atr').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      const atrData = chartData.map((d, i) => ({
        time: d.time,
        value: 2 + Math.sin(i / 10) * 1
      }));
      atrSeries.setData(atrData);
    } else if (type === 'pa') {
      const markers: any[] = [];
      for (let i = 2; i < chartData.length; i++) {
        const curr = chartData[i];
        const prev = chartData[i-1];
        // Pin Bar detection
        const body = Math.abs(curr.open - curr.close);
        const range = curr.high - curr.low;
        if (body < range * 0.3 && (curr.high - Math.max(curr.open, curr.close)) > range * 0.5) {
          markers.push({ time: curr.time, position: 'aboveBar', color: '#ef5350', shape: 'pin', text: 'Pin Bar' });
        }
        // Engulfing
        if (curr.close > curr.open && prev.close < prev.open && curr.close > prev.open && curr.open < prev.close) {
          markers.push({ time: curr.time, position: 'belowBar', color: '#26a69a', shape: 'arrowUp', text: 'Bullish Engulfing' });
        }
      }
      createSeriesMarkers(candlestickSeries, markers.slice(-10));
    } else if (type === 'br') {
      const resistance = 115;
      const resLine = chart.addSeries(LineSeries, { color: '#ef5350', lineWidth: 1, lineStyle: LineStyle.Dashed });
      resLine.setData([{ time: chartData[0].time, value: resistance }, { time: chartData[chartData.length-1].time, value: resistance }]);
      
      const markers: any[] = [];
      chartData.forEach((d, i) => {
        if (d.close > resistance && chartData[i-1]?.close <= resistance) {
          markers.push({ time: d.time, position: 'aboveBar', color: '#26a69a', shape: 'arrowUp', text: 'Breakout' });
        }
      });

      createSeriesMarkers(candlestickSeries, markers);
    } else if (type === 'vwap') {
      const vwapSeries = chart.addSeries(LineSeries, { color: '#7e57c2', lineWidth: 2, title: 'VWAP' });
      const vwapData = chartData.map((d, i) => {
        const slice = chartData.slice(0, i + 1);
        const tpv = slice.reduce((acc, curr) => acc + (curr.high + curr.low + curr.close) / 3 * 100, 0);
        const cumVol = (i + 1) * 100;
        return { time: d.time, value: tpv / cumVol };
      });

      vwapSeries.setData(vwapData);
    } else if (type === 'ichimoku') {
      const tenkan = chart.addSeries(LineSeries, { color: '#2196f3', lineWidth: 1, title: 'Tenkan' });
      const kijun = chart.addSeries(LineSeries, { color: '#f44336', lineWidth: 1, title: 'Kijun' });
      tenkan.setData(chartData.map((d, i) => ({ time: d.time, value: d.close + Math.sin(i/10) * 2 })));
      kijun.setData(chartData.map((d, i) => ({ time: d.time, value: d.close + Math.cos(i/15) * 3 })));
    } else if (type === 'supertrend') {
      const stSeries = chart.addSeries(LineSeries, { color: '#00c853', lineWidth: 2, title: 'Supertrend' });
      stSeries.setData(chartData.map((d, i) => ({ time: d.time, value: d.low - 2 - Math.random() })));
    } else if (type === 'psar') {
      const psarSeries = chart.addSeries(LineSeries, { color: '#ffeb3b', lineWidth: 2, lineStyle: LineStyle.Dotted, title: 'PSAR' });
      psarSeries.setData(chartData.map((d, i) => ({ time: d.time, value: i % 20 < 10 ? d.low - 1 : d.high + 1 })));
    } else if (type === 'stoch') {
      const k = chart.addSeries(LineSeries, { color: '#2196f3', lineWidth: 1, title: 'Stoch %K', priceScaleId: 'stoch' });
      const d = chart.addSeries(LineSeries, { color: '#ff9800', lineWidth: 1, title: 'Stoch %D', priceScaleId: 'stoch' });
      chart.priceScale('stoch').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      k.setData(chartData.map((item, i) => ({ time: item.time, value: 50 + Math.sin(i/5) * 30 })));
      d.setData(chartData.map((item, i) => ({ time: item.time, value: 50 + Math.sin(i/7) * 25 })));
    } else if (type === 'adx') {
      const adx = chart.addSeries(LineSeries, { color: '#9c27b0', lineWidth: 2, title: 'ADX', priceScaleId: 'adx' });
      chart.priceScale('adx').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      adx.setData(chartData.map((d, i) => ({ time: d.time, value: 20 + Math.sin(i/20) * 15 })));
    } else if (type === 'cci') {
      const cci = chart.addSeries(LineSeries, { color: '#00bcd4', lineWidth: 2, title: 'CCI', priceScaleId: 'cci' });
      chart.priceScale('cci').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      cci.setData(chartData.map((d, i) => ({ time: d.time, value: Math.sin(i/10) * 100 })));
    } else if (type === 'obv') {
      const obv = chart.addSeries(LineSeries, { color: '#4caf50', lineWidth: 2, title: 'OBV', priceScaleId: 'obv' });
      chart.priceScale('obv').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      obv.setData(chartData.map((d, i) => ({ time: d.time, value: i * 1000 + Math.random() * 500 })));
    } else if (type === 'cmf') {
      const cmf = chart.addSeries(HistogramSeries, { color: '#8bc34a', title: 'CMF', priceScaleId: 'cmf' });
      chart.priceScale('cmf').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      cmf.setData(chartData.map((d, i) => ({ time: d.time, value: Math.sin(i/15) * 0.5, color: Math.sin(i/15) > 0 ? '#26a69a' : '#ef5350' })));
    } else if (type === 'keltner' || type === 'donchian') {
      const upper = chart.addSeries(LineSeries, { color: '#ff5722', lineWidth: 1, title: 'Upper' });
      const lower = chart.addSeries(LineSeries, { color: '#ff5722', lineWidth: 1, title: 'Lower' });
      upper.setData(chartData.map((d, i) => ({ time: d.time, value: d.high + 2 })));
      lower.setData(chartData.map((d, i) => ({ time: d.time, value: d.low - 2 })));
    } else if (type === 'vp') {
      const vp = chart.addSeries(HistogramSeries, { color: 'rgba(41, 98, 255, 0.2)', title: 'Volume Profile', priceScaleId: 'right' });
      vp.setData(chartData.slice(-50).map((d, i) => ({ time: d.time, value: d.close, color: 'rgba(41, 98, 255, 0.1)' })));
    } else if (type === 'pivot') {
      const p = chart.addSeries(LineSeries, { color: '#9e9e9e', lineWidth: 1, lineStyle: LineStyle.Dashed, title: 'Pivot' });
      const r1 = chart.addSeries(LineSeries, { color: '#ef5350', lineWidth: 1, lineStyle: LineStyle.Dotted, title: 'R1' });
      const s1 = chart.addSeries(LineSeries, { color: '#26a69a', lineWidth: 1, lineStyle: LineStyle.Dotted, title: 'S1' });
      const val = 105;
      p.setData([{ time: chartData[0].time, value: val }, { time: chartData[chartData.length-1].time, value: val }]);
      r1.setData([{ time: chartData[0].time, value: val + 5 }, { time: chartData[chartData.length-1].time, value: val + 5 }]);
      s1.setData([{ time: chartData[0].time, value: val - 5 }, { time: chartData[chartData.length-1].time, value: val - 5 }]);
    } else if (type === 'zigzag') {
      const zz = chart.addSeries(LineSeries, { color: '#ffeb3b', lineWidth: 2, title: 'ZigZag' });
      const zzData = [];
      for(let i=0; i<chartData.length; i+=20) {
        zzData.push({ time: chartData[i].time, value: i % 40 === 0 ? chartData[i].high : chartData[i].low });
      }
      zz.setData(zzData);
    } else if (['tema', 'wma', 'hull'].includes(type as string)) {
      const ma = chart.addSeries(LineSeries, { color: '#e91e63', lineWidth: 2, title: type?.toUpperCase() });
      ma.setData(chartData.map((d, i) => ({ time: d.time, value: d.close + Math.sin(i/20) * 1.5 })));
    } else if (type === 'coppock') {
      const cp = chart.addSeries(LineSeries, { color: '#3f51b5', lineWidth: 2, title: 'Coppock', priceScaleId: 'cp' });
      chart.priceScale('cp').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      cp.setData(chartData.map((d, i) => ({ time: d.time, value: Math.sin(i/25) * 10 })));
    } else if (type === 'ao') {
      const ao = chart.addSeries(HistogramSeries, { title: 'Awesome Oscillator', priceScaleId: 'ao' });
      chart.priceScale('ao').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      ao.setData(chartData.map((d, i) => ({ time: d.time, value: Math.sin(i/10) * 5, color: Math.sin(i/10) > Math.sin((i-1)/10) ? '#26a69a' : '#ef5350' })));
    } else if (type === 'wpr') {
      const wpr = chart.addSeries(LineSeries, { color: '#ff5722', lineWidth: 2, title: 'Williams %R', priceScaleId: 'wpr' });
      chart.priceScale('wpr').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      wpr.setData(chartData.map((d, i) => ({ time: d.time, value: -50 + Math.sin(i/8) * 40 })));
    } else if (['doji', 'hammer', 'shooting_star', 'morning_star', 'evening_star', 'harami', 'piercing_line', 'dark_cloud_cover', 'tweezer_tops', 'tweezer_bottoms', 'marubozu', 'spinning_top', 'three_white_soldiers', 'three_black_crows', 'bullish_engulfing', 'bearish_engulfing'].includes(type as string)) {
      const markers: any[] = [];
      const lastIdx = chartData.length - 1;
      const pos = lastIdx - 20;
      const isBullish = ['hammer', 'morning_star', 'bullish_engulfing', 'piercing_line', 'tweezer_bottoms', 'three_white_soldiers', 'marubozu'].includes(type as string);
      
      markers.push({ 
        time: chartData[pos].time, 
        position: isBullish ? 'belowBar' : 'aboveBar', 
        color: isBullish ? '#26a69a' : '#ef5350', 
        shape: isBullish ? 'arrowUp' : 'arrowDown', 
        text: type?.replace('_', ' ').toUpperCase() 
      });

      createSeriesMarkers(candlestickSeries, markers);
    } else if (['head_shoulders', 'double_top', 'double_bottom', 'triple_top', 'triple_bottom', 'rising_wedge', 'falling_wedge', 'bull_flag', 'bear_flag', 'pennant', 'sym_triangle', 'asc_triangle', 'desc_triangle', 'cup_handle'].includes(type as string)) {
      const patternLine = chart.addSeries(LineSeries, { color: '#2962FF', lineWidth: 2, lineStyle: LineStyle.Dashed, title: type?.replace('_', ' ').toUpperCase() });
      const lastIdx = chartData.length - 1;
      const basePrice = chartData[lastIdx - 60].close;
      
      let patternData = [];
      if (type === 'head_shoulders') {
        patternData = [
          { time: chartData[lastIdx - 60].time, value: basePrice },
          { time: chartData[lastIdx - 50].time, value: basePrice + 10 },
          { time: chartData[lastIdx - 40].time, value: basePrice + 5 },
          { time: chartData[lastIdx - 30].time, value: basePrice + 20 },
          { time: chartData[lastIdx - 20].time, value: basePrice + 5 },
          { time: chartData[lastIdx - 10].time, value: basePrice + 10 },
          { time: chartData[lastIdx].time, value: basePrice }
        ];
      } else if (type === 'double_top') {
        patternData = [
          { time: chartData[lastIdx - 50].time, value: basePrice },
          { time: chartData[lastIdx - 40].time, value: basePrice + 15 },
          { time: chartData[lastIdx - 30].time, value: basePrice + 5 },
          { time: chartData[lastIdx - 20].time, value: basePrice + 15 },
          { time: chartData[lastIdx - 10].time, value: basePrice }
        ];
      } else if (type === 'double_bottom') {
        patternData = [
          { time: chartData[lastIdx - 50].time, value: basePrice },
          { time: chartData[lastIdx - 40].time, value: basePrice - 15 },
          { time: chartData[lastIdx - 30].time, value: basePrice - 5 },
          { time: chartData[lastIdx - 20].time, value: basePrice - 15 },
          { time: chartData[lastIdx - 10].time, value: basePrice }
        ];
      } else {
        patternData = [
          { time: chartData[lastIdx - 50].time, value: basePrice },
          { time: chartData[lastIdx - 40].time, value: basePrice + 10 },
          { time: chartData[lastIdx - 30].time, value: basePrice - 5 },
          { time: chartData[lastIdx - 20].time, value: basePrice + 15 },
          { time: chartData[lastIdx - 10].time, value: basePrice }
        ];
      }
      patternLine.setData(patternData);
    } else if (type === 'smc' || type === 'sn') {
      const lastCandle = chartData[chartData.length - 1];
      const levelSeries = chart.addSeries(LineSeries, { color: '#ff5252', lineWidth: 2, lineStyle: LineStyle.Dashed });
      levelSeries.setData([
        { time: chartData[chartData.length - 50].time, value: lastCandle.high + 3 },
        { time: chartData[chartData.length - 1].time, value: lastCandle.high + 3 }
      ]);
      
      const markers: any[] = [];
      for (let i = chartData.length - 100; i < chartData.length - 10; i++) {
        const current = chartData[i];
        const prev = chartData[i - 1];
        const next = chartData[i + 1];
        
        if (current.high > prev.high && current.high > next.high && markers.length < 2) {
          markers.push({ time: current.time, position: 'aboveBar', color: '#fbc02d', shape: 'arrowDown', text: 'BOS' });
        }
        if (current.low < prev.low && current.low < next.low && markers.length >= 2 && markers.length < 4) {
          markers.push({ time: current.time, position: 'belowBar', color: '#26a69a', shape: 'arrowUp', text: 'CHoCH' });
        }
      }
      createSeriesMarkers(candlestickSeries, markers);
    } else if (type === 'fibo') {
      const high = Math.max(...chartData.map(d => d.high));
      const low = Math.min(...chartData.map(d => d.low));
      const diff = high - low;
      [0, 0.382, 0.5, 0.618, 1].forEach(lvl => {
        const val = high - diff * lvl;
        const fib = chart.addSeries(LineSeries, { color: 'rgba(209, 212, 220, 0.2)', lineWidth: 1, lineStyle: LineStyle.Dotted });
        fib.setData([{ time: chartData[0].time, value: val }, { time: chartData[chartData.length - 1].time, value: val }]);
      });
    }

    // Fix 5: ResizeObserver (Pixel-perfect responsiveness)
    const resizeObserver = new ResizeObserver(entries => {
      if (entries.length === 0) return;
      const { width, height: entryHeight } = entries[0].contentRect;
      chart.applyOptions({ width, height: entryHeight || height });
    });

    resizeObserver.observe(container);

    // Fix 6: Custom Wheel Scaling for Price Axis (TradingView Style)
    const handleWheel = (e: WheelEvent) => {
      const rect = container.getBoundingClientRect();
      const isOverPriceScale = e.offsetX > rect.width - 60;
      
      if (isOverPriceScale) {
        e.preventDefault();
        const currentOptions = chart.priceScale('right').options();
        const currentMargins = currentOptions.scaleMargins || { top: 0.1, bottom: 0.2 };
        
        // Scroll Down (deltaY > 0) -> Compress (Margins increase)
        // Scroll Up (deltaY < 0) -> Expand (Margins decrease)
        const factor = e.deltaY > 0 ? 1.1 : 0.9;
        
        chart.priceScale('right').applyOptions({
          scaleMargins: {
            top: Math.max(0.02, Math.min(0.48, currentMargins.top * factor)),
            bottom: Math.max(0.02, Math.min(0.48, currentMargins.bottom * factor))
          }
        });

      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      resizeObserver.disconnect();
      container.removeEventListener('wheel', handleWheel);
      chart.remove();
    };
  }, [type, chartData, height]);

  const resetView = () => {
    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
      chartRef.current.priceScale('right').applyOptions({ autoScale: true });
    }
  };

  return (
    <div className={`relative group ${className}`} style={{ height: `${height}px` }}>
      <div ref={chartContainerRef} className="w-full h-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-[#0a0a0a]" />
      
      {/* Chart Controls Overlay */}
      <div className="absolute top-6 right-6 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
        <button 
          onClick={resetView}
          className="p-2 bg-[#1e222d]/80 hover:bg-[#2a2e39] text-zinc-400 hover:text-white rounded-lg border border-white/10 backdrop-blur-md transition-all shadow-xl pointer-events-auto"
          title="Reset View"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Advanced Legend Overlay */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none flex flex-col gap-1">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-white tracking-tight">BTC/USD</span>
          <span className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Binance</span>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex gap-1.5 items-center">
            <span className="text-[10px] font-bold text-zinc-500 uppercase">O</span>
            <span className="text-[10px] font-mono text-emerald-400">{chartData[chartData.length-1].open.toFixed(2)}</span>
          </div>
          <div className="flex gap-1.5 items-center">
            <span className="text-[10px] font-bold text-zinc-500 uppercase">H</span>
            <span className="text-[10px] font-mono text-emerald-400">{chartData[chartData.length-1].high.toFixed(2)}</span>
          </div>
          <div className="flex gap-1.5 items-center">
            <span className="text-[10px] font-bold text-zinc-500 uppercase">L</span>
            <span className="text-[10px] font-mono text-rose-400">{chartData[chartData.length-1].low.toFixed(2)}</span>
          </div>
          <div className="flex gap-1.5 items-center">
            <span className="text-[10px] font-bold text-zinc-500 uppercase">C</span>
            <span className="text-[10px] font-mono text-emerald-400">{chartData[chartData.length-1].close.toFixed(2)}</span>
          </div>
        </div>
        {type && (
          <div className="mt-1 flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md w-fit">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{type.replace('_', ' ')} Active</span>
          </div>
        )}
      </div>

      {/* Advanced Watermark */}
      <div className="absolute bottom-16 right-8 pointer-events-none opacity-10 select-none flex flex-col items-end">
        <span className="text-4xl font-black italic tracking-tighter text-white uppercase leading-none">Trading</span>
        <span className="text-4xl font-black italic tracking-tighter text-white uppercase leading-none">Library Pro</span>
      </div>

      {/* Bottom Status Bar */}
      <div className="absolute bottom-4 left-6 right-6 z-10 flex justify-between items-center pointer-events-none">
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Server Status:</span>
            <span className="text-[9px] font-bold text-emerald-400 uppercase">Optimal</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Latency:</span>
            <span className="text-[9px] font-bold text-white/60 uppercase">12ms</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Last Update:</span>
          <span className="text-[9px] font-bold text-white/60 uppercase">{new Date().toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
});

const PositionSizeCalculator = () => {
  const [balance, setBalance] = useState<number>(10000);
  const [risk, setRisk] = useState<number>(1);
  const [stopLoss, setStopLoss] = useState<number>(20);
  const [pair, setPair] = useState<string>('EURUSD');

  const lotSize = useMemo(() => {
    const riskAmount = balance * (risk / 100);
    // Simplified pip value calculation for major pairs
    const pipValue = 10; // $10 per standard lot for EURUSD
    const size = riskAmount / (stopLoss * pipValue);
    return size.toFixed(2);
  }, [balance, risk, stopLoss, pair]);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <Calculator className="text-indigo-400" size={20} />
        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Risk Calculator</h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Account Balance ($)</label>
          <input 
            type="number" 
            value={balance} 
            onChange={(e) => setBalance(Number(e.target.value))}
            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-indigo-500/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Risk (%)</label>
          <input 
            type="number" 
            value={risk} 
            onChange={(e) => setRisk(Number(e.target.value))}
            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-indigo-500/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Stop Loss (Pips)</label>
          <input 
            type="number" 
            value={stopLoss} 
            onChange={(e) => setStopLoss(Number(e.target.value))}
            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-indigo-500/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Currency Pair</label>
          <select 
            value={pair} 
            onChange={(e) => setPair(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-indigo-500/50"
          >
            <option value="EURUSD">EUR/USD</option>
            <option value="GBPUSD">GBP/USD</option>
            <option value="USDJPY">USD/JPY</option>
            <option value="AUDUSD">AUD/USD</option>
          </select>
        </div>
      </div>
      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Recommended Lot Size</p>
          <p className="text-2xl font-bold text-emerald-400">{lotSize} <span className="text-xs text-zinc-500">Lots</span></p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Risk Amount</p>
          <p className="text-lg font-bold text-rose-400">${(balance * (risk / 100)).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );

};

const CourseView = ({ course, onComplete }: { course: Course, onComplete: () => void }) => {
  const [currentModule, setCurrentModule] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizResult, setQuizResult] = useState<boolean | null>(null);

  const module = course.modules[currentModule];

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-bold text-white">{course.title}</h2>
      <p className="text-zinc-400">{course.description}</p>
      
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4">{module.title}</h3>
        <p className="text-zinc-300 mb-6">{module.content}</p>
        
        {!showQuiz && module.quiz && (
          <button onClick={() => setShowQuiz(true)} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold">
            Take Quiz
          </button>
        )}

        {showQuiz && module.quiz && (
          <div className="space-y-4">
            {module.quiz.map((q, i) => (
              <div key={i} className="space-y-2">
                <p className="text-white">{q.question}</p>
                {q.options.map((opt, j) => (
                  <button key={j} onClick={() => setQuizResult(j === q.correctAnswer)} className="block w-full p-3 bg-black/40 text-white rounded-lg border border-white/10">
                    {opt}
                  </button>
                ))}
              </div>
            ))}
            {quizResult !== null && (
              <div className={`p-4 rounded-lg ${quizResult ? 'bg-emerald-900/50 text-emerald-400' : 'bg-rose-900/50 text-rose-400'}`}>
                {quizResult ? 'Correct!' : 'Incorrect. Try again.'}
                {quizResult && <button onClick={onComplete} className="block mt-4 px-4 py-2 bg-white text-black rounded-lg">Next Module</button>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

};

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const forexBasics: LibraryItem[] = [
  {
    title: "What is Forex?",
    content: "Forex (Foreign Exchange) is the global marketplace for buying and selling currencies. It's the largest financial market in the world, with over $6 trillion traded daily.",
    icon: Globe,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1611974714608-6600c3247edc?auto=format&fit=crop&q=80&w=800",
    category: "basics",
    masteryCount: 12450,
    hasAudio: true,
    details: [
      "Decentralized global market",
      "Open 24 hours a day, 5 days a week",
      "High liquidity and low transaction costs",
      "Traded via brokers and financial institutions"
    ]
  },
  {
    title: "Currency Pairs",
    content: "Currencies are traded in pairs (e.g., EUR/USD). Majors contain USD, Minors don't contain USD but have major currencies, and Exotics pair a major with an emerging economy currency.",
    icon: ArrowRightLeft,
    image: "/assets/images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    category: "basics",
    masteryCount: 8900,
    hasAudio: true,
    details: [
      "Base Currency (First) vs Quote Currency (Second)",
      "Major Pairs: EUR/USD, GBP/USD, USD/JPY, USD/CHF",
      "Commodity Pairs: AUD/USD, USD/CAD, NZD/USD",
      "Cross Pairs: EUR/GBP, GBP/JPY, EUR/JPY"
    ]
  },
  {
    title: "Pips & Lots",
    content: "A 'pip' is the smallest price move (usually the 4th decimal). A 'lot' is the unit size (Standard = 100k, Mini = 10k, Micro = 1k).",
    icon: Hash,
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    category: "basics",
    masteryCount: 7200,
    hasAudio: true,
    details: [
      "1 Pip = 0.0001 (for most pairs)",
      "JPY Pairs: 1 Pip = 0.01",
      "Standard Lot (1.0) = $10/pip on EUR/USD",
      "Mini Lot (0.1) = $1/pip",
      "Micro Lot (0.01) = $0.10/pip"
    ]
  },
  {
    title: "Leverage & Margin",
    content: "Leverage allows you to control a large position with a small amount of money (Margin). While it magnifies profits, it equally magnifies losses.",
    icon: Zap,
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    category: "basics",
    masteryCount: 6500,
    hasAudio: true,
    details: [
      "Margin is the 'collateral' required to open a trade",
      "1:100 Leverage means $1,000 controls $100,000",
      "Margin Call occurs when equity falls below a certain level",
      "Stop Out is the automatic closing of trades by the broker"
    ]
  },
  {
    title: "Bid/Ask Spread",
    content: "The Bid is the price you sell at, the Ask is the price you buy at. The difference between them is the Spread, which is the broker's fee.",
    icon: ArrowDownUp,
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    category: "basics",
    masteryCount: 5400,
    hasAudio: true,
    details: [
      "Bid = Sell Price (Lower)",
      "Ask = Buy Price (Higher)",
      "Spread = Ask - Bid",
      "Variable spreads widen during low liquidity or high news"
    ]
  },
  {
    title: "mkt sesss",
    content: "The market is open 24/5, divided into four major sessions: Sydney, Tokyo, London, and New York. volati peaks when sessions overlap (e.g., London/NY).",
    icon: Clock,
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800",
    category: "basics",
    masteryCount: 9800,
    hasAudio: true,
    details: [
      "Asian Session (Tokyo/Sydney): Low volati",
      "London Session: High liquidity, trend starts",
      "New York Session: High volati, news events",
      "London/NY Overlap: The most active time of day"
    ]
  },
  {
    title: "Types of Orders",
    content: "Market orders execute immediately at the current price. Limit orders execute at a specific price or better. Stop orders trigger when a specific price is reached.",
    icon: Target,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    category: "basics",
    masteryCount: 4300,
    hasAudio: true,
    details: [
      "Market Order: Instant execution",
      "Buy Limit: Buy below current price",
      "Sell Limit: Sell above current price",
      "Buy Stop: Buy above current price (breakout)",
      "Sell Stop: Sell below current price (breakout)"
    ]
  },
  {
    title: "Risk Management",
    content: "The practice of protecting your trading capital. Key concepts include the 1% rule (never risk more than 1% per trade) and maintaining a positive Risk:Reward ratio.",
    icon: ShieldCheck,
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    category: "basics",
    masteryCount: 15600,
    hasAudio: true,
    details: [
      "The 1% Rule: Never risk more than 1% of equity",
      "Risk to Reward (R:R): Aim for at least 1:2",
      "Stop Loss: The most important tool in trading",
      "Position Sizing: Adjusting lot size based on SL pips"
    ]
  }
];

const indicators: LibraryItem[] = [
  {
    title: "Moving Average (SMA & EMA)",
    content: "Smooths out price data to identify the trend direction. EMA reacts faster to recent price changes than SMA.",
    howToUse: "Buy when price crosses above the MA, sell when it crosses below. Often used in pairs (e.g., 50 & 200 MA) for crossover signals (Golden Cross/Death Cross).",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1611974714608-6600c3247edc?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "sma",
    category: "indicators",
    masteryCount: 11200,
    hasAudio: true,
    details: [
      "SMA: Simple Moving Average (Equal weight)",
      "EMA: Exponential Moving Average (Recent weight)",
      "Golden Cross: 50 EMA crosses above 200 EMA",
      "Death Cross: 50 EMA crosses below 200 EMA"
    ]
  },
  {
    title: "Relative Strength Index (RSI)",
    content: "A momentum oscillator measuring the speed and change of price movements, oscillating between 0 and 100.",
    howToUse: "RSI > 70 indicates overbought (potential sell/reversal), RSI < 30 indicates oversold (potential buy). Look for divergences between RSI and price.",
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "rsi",
    category: "indicators",
    masteryCount: 14500,
    hasAudio: true,
    details: [
      "Overbought: Above 70 (Potential reversal)",
      "Oversold: Below 30 (Potential reversal)",
      "Bullish Divergence: Price lower low, RSI higher low",
      "Bearish Divergence: Price higher high, RSI lower high"
    ]
  },
  {
    title: "MACD",
    content: "Moving Average Convergence Divergence shows the relationship between two moving averages of a security's price.",
    howToUse: "Traders look for the MACD line crossing above the signal line (bullish) or below (bearish). Histogram shows momentum strength.",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "macd",
    category: "indicators",
    masteryCount: 9300,
    hasAudio: true,
    details: [
      "MACD Line: 12 EMA - 26 EMA",
      "Signal Line: 9 EMA of MACD Line",
      "Zero Line Crossover: Trend confirmation",
      "Histogram: Measures distance between MACD and Signal"
    ]
  },
  {
    title: "Bollinger Bands",
    content: "Consists of a simple moving average and two standard deviation bands that measure market volati.",
    howToUse: "Prices touching the upper band may indicate overbought conditions. A 'squeeze' (bands contracting) indicates low volati and a potential explosive breakout.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "bb",
    category: "indicators",
    masteryCount: 6700,
    hasAudio: true,
    details: [
      "Upper Band: SMA + 2 Standard Deviations",
      "Lower Band: SMA - 2 Standard Deviations",
      "The Squeeze: Low volati period",
      "The Walk: Price riding the upper/lower band in a trend"
    ]
  },
  {
    title: "Fibonacci Retracement",
    content: "Horizontal lines indicating where support and resistance are likely to occur, based on Fibonacci numbers.",
    howToUse: "Draw from swing low to swing high. Look for price to retrace to key levels (38.2%, 50%, 61.8%) before continuing the original trend.",
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "fibo",
    category: "indicators",
    masteryCount: 8200,
    hasAudio: true,
    details: [
      "Golden Ratio: 61.8%",
      "Deep Retracement: 78.6%",
      "Equilibrium: 50.0%",
      "Extension Levels: 1.272, 1.618 (Targets)"
    ]
  },
  {
    title: "Average True Range (ATR)",
    content: "A technical analysis indicator that measures market volati by decomposing the entire range of an asset price for that period.",
    howToUse: "Used to set stop-loss orders. A higher ATR means higher volati, requiring wider stop losses to avoid being prematurely stopped out.",
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "atr",
    category: "indicators",
    masteryCount: 5100,
    hasAudio: true,
    details: [
      "Measures volati, not direction",
      "Standard setting: 14 periods",
      "Used for 'volati Stops' (e.g., 1.5x ATR)",
      "High ATR = High risk/reward potential"
    ]
  },
  {
    title: "VWAP",
    content: "Volume Weighted Average Price is a trading benchmark that gives the average price a security has traded at throughout the day, based on both volume and price.",
    howToUse: "Institutional traders use VWAP to determine if they bought at a good price. Above VWAP is bullish, below is bearish.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "vwap",
    category: "indicators",
    masteryCount: 9200,
    details: ["Benchmark for institutional execution", "Calculated intra-day", "Support/Resistance level"]
  },
  {
    title: "Ichimoku Cloud",
    content: "A comprehensive indicator that defines support and resistance, identifies trend direction, gauges momentum and provides trading signals.",
    howToUse: "The 'Cloud' (Kumo) is the most important part. Price above cloud is bullish, below is bearish.",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "ichimoku",
    category: "indicators",
    masteryCount: 7800,
    details: ["Tenkan-sen (Conversion Line)", "Kijun-sen (Base Line)", "Senkou Span A & B (Cloud)"]
  },
  {
    title: "Supertrend",
    content: "A trend-following indicator based on ATR and a multiplier to identify the current trend direction.",
    howToUse: "Buy when the line turns green and moves below price. Sell when it turns red and moves above price.",
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "supertrend",
    category: "indicators",
    masteryCount: 12000,
    details: ["ATR-based trailing stop", "Trend identification", "Entry/Exit signals"]
  },
  {
    title: "Parabolic SAR",
    content: "Used to find potential reversals in the market price direction of an asset.",
    howToUse: "Dots below price indicate an uptrend. Dots above price indicate a downtrend. Reversals occur when dots flip.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "psar",
    category: "indicators",
    masteryCount: 6500,
    details: ["Stop and Reverse", "Trailing stop loss tool", "Trend following"]
  },
  {
    title: "Stochastic Oscillator",
    content: "A momentum indicator comparing a particular closing price of a security to a range of its prices over a certain period of time.",
    howToUse: "Overbought above 80, oversold below 20. Look for %K and %D crossovers.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "stoch",
    category: "indicators",
    masteryCount: 8900,
    details: ["%K Fast Line", "%D Slow Line", "Overbought/Oversold levels"]
  },
  {
    title: "ADX (Average Directional Index)",
    content: "Measures the strength of a trend regardless of its direction.",
    howToUse: "ADX > 25 indicates a strong trend. ADX < 20 indicates a weak or non-trending market.",
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "adx",
    category: "indicators",
    masteryCount: 5400,
    details: ["Trend strength measurement", "Non-directional", "Used with +DI and -DI"]
  },
  {
    title: "CCI (Commodity Channel Index)",
    content: "A versatile indicator that can be used to identify a new trend or warn of extreme conditions.",
    howToUse: "Values above +100 indicate overbought, below -100 indicate oversold.",
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "cci",
    category: "indicators",
    masteryCount: 4200,
    details: ["Measures deviation from average", "Cyclical trend identification", "Momentum indicator"]
  },
  {
    title: "On-Balance Volume (OBV)",
    content: "A momentum indicator that uses volume flow to predict changes in stock price.",
    howToUse: "Rising OBV confirms price uptrend. Falling OBV confirms price downtrend. Divergence warns of reversal.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "obv",
    category: "indicators",
    masteryCount: 6100,
    details: ["Cumulative volume flow", "Trend confirmation", "Smart money indicator"]
  },
  {
    title: "Chaikin Money Flow (CMF)",
    content: "Measures the amount of Money Flow Volume over a specific period.",
    howToUse: "Above 0 is bullish (buying pressure), below 0 is bearish (selling pressure).",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "cmf",
    category: "indicators",
    masteryCount: 3900,
    details: ["Buying vs Selling pressure", "Volume-weighted", "Trend confirmation"]
  },
  {
    title: "Keltner Channels",
    content: "volati-based envelopes set above and below an exponential moving average.",
    howToUse: "Similar to Bollinger Bands but uses ATR for band width. Breakouts above upper band are bullish.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "keltner",
    category: "indicators",
    masteryCount: 4500,
    details: ["ATR-based bands", "EMA-based center line", "volati breakouts"]
  },
  {
    title: "Donchian Channels",
    content: "Formed by the high of the highest high and the low of the lowest low for the last n periods.",
    howToUse: "Used to identify breakouts. Price touching the upper line is a buy signal in a trend.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "donchian",
    category: "indicators",
    masteryCount: 3200,
    details: ["Breakout identification", "Trend following", "Turtle trading system core"]
  },
  {
    title: "Volume Profile",
    content: "An advanced charting study that displays trading activity over a specified time period at specified price levels.",
    howToUse: "Identify Point of Control (POC) and Value Areas. High volume nodes act as support/resistance.",
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "vp",
    category: "indicators",
    masteryCount: 8700,
    details: ["Point of Control (POC)", "Value Area High/Low", "Volume at Price"]
  },
  {
    title: "Pivot Points",
    content: "A technical analysis indicator used to determine the overall trend of the market over different time frames.",
    howToUse: "The pivot point itself is the primary support/resistance. R1, R2, S1, S2 are secondary levels.",
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "pivot",
    category: "indicators",
    masteryCount: 9500,
    details: ["Standard floor pivots", "Daily/Weekly/Monthly levels", "Intraday support/resistance"]
  },
  {
    title: "ZigZag",
    content: "Connects points on a chart when they reverse by a percentage greater than a pre-specified variable.",
    howToUse: "Helps filter out market noise and visualize the primary trend and waves.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "zigzag",
    category: "indicators",
    masteryCount: 4100,
    details: ["Trend visualization", "Wave analysis", "Noise reduction"]
  },
  {
    title: "TEMA (Triple EMA)",
    content: "A technical indicator used for smoothing price data and reducing the lag of a normal EMA.",
    howToUse: "Reacts much faster than SMA or EMA. Used for short-term trend following.",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "tema",
    category: "indicators",
    masteryCount: 2800,
    details: ["Reduced lag", "Triple smoothing", "Fast trend identification"]
  },
  {
    title: "WMA (Weighted Moving Average)",
    content: "Assigns more weight to recent data points than older ones.",
    howToUse: "More sensitive than SMA. Used to identify trend changes earlier.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "wma",
    category: "indicators",
    masteryCount: 3400,
    details: ["Linear weighting", "Trend following", "Lag reduction"]
  },
  {
    title: "Hull Moving Average",
    content: "An extremely fast and smooth moving average that almost eliminates lag.",
    howToUse: "Excellent for identifying turning points in the market with high precision.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "hull",
    category: "indicators",
    masteryCount: 4700,
    details: ["Zero lag goal", "Smooth curve", "Precise entry signals"]
  },
  {
    title: "Coppock Curve",
    content: "A long-term price momentum indicator used primarily to identify major bottoms in a stock market index.",
    howToUse: "Buy when the curve turns up from below zero. Primarily used on monthly charts.",
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "coppock",
    category: "indicators",
    masteryCount: 2100,
    details: ["Long-term momentum", "Market bottom identification", "Monthly chart focus"]
  },
  {
    title: "Awesome Oscillator (AO)",
    content: "Used to measure market momentum. It calculates the difference between a 34-period and 5-period SMA.",
    howToUse: "Zero line crossovers and 'Twin Peaks' are common signals.",
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "ao",
    category: "indicators",
    masteryCount: 5800,
    details: ["Momentum histogram", "Zero line crossover", "Saucer signals"]
  },
  {
    title: "Williams %R",
    content: "A momentum indicator that measures overbought and oversold levels, similar to the Stochastic Oscillator.",
    howToUse: "Scale is -100 to 0. Above -20 is overbought, below -80 is oversold.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "wpr",
    category: "indicators",
    masteryCount: 3600,
    details: ["Momentum oscillator", "Overbought/Oversold", "Fast reaction"]
  }
];

const strategies: LibraryItem[] = [
  {
    title: "Price Action Trading",
    content: "Making trading decisions based strictly on price movement on the chart, without relying on lagging indicators.",
    howToUse: "Identify key support/resistance levels, trendlines, and candlestick patterns (pin bars, engulfing bars, inside bars) to enter trades at optimal locations.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "pa",
    category: "strategies",
    masteryCount: 18900,
    hasAudio: true,
    details: [
      "Clean charts, no indicators",
      "Focus on Support and Resistance",
      "Candlestick pattern confirmation",
      "Market structure analysis"
    ]
  },
  {
    title: "Smart Money Concepts (SMC)",
    content: "Trading based on the presumed actions of institutional players (banks, hedge funds) by identifying liquidity and order blocks.",
    howToUse: "Look for 'Break of Structure' (BOS) or 'Change of Character' (CHOCH). Enter trades at unmitigated order blocks or fair value gaps (FVG) where institutions left footprints.",
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "smc",
    category: "strategies",
    masteryCount: 22400,
    hasAudio: true,
    details: [
      "Order Blocks (Institutional footprints)",
      "Fair Value Gaps (Imbalances)",
      "Liquidity Sweeps (Stop hunts)",
      "Premium vs Discount pricing"
    ]
  },
  {
    title: "Breakout & Retest",
    content: "Entering a trade when the price moves outside a defined support or resistance level, waiting for a pullback to confirm.",
    howToUse: "Wait for price to break a key level with strong momentum. Instead of entering immediately, wait for price to retest the broken level (former resistance becomes support) before entering.",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "br",
    category: "strategies",
    masteryCount: 13400,
    hasAudio: true,
    details: [
      "Wait for the 'Break'",
      "Wait for the 'Retest'",
      "Former Resistance becomes Support",
      "Former Support becomes Resistance"
    ]
  },
  {
    title: "Supply and Demand",
    content: "Identifying zones on the chart where massive buying or selling previously occurred, leaving unfilled orders.",
    howToUse: "Draw zones around the origin of strong impulsive moves. When price returns to these zones, look for reversal signals to enter in the direction of the original strong move.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "sn",
    category: "strategies",
    masteryCount: 11200,
    hasAudio: true,
    details: [
      "Rally-Base-Rally (Demand)",
      "Drop-Base-Drop (Supply)",
      "Rally-Base-Drop (Supply reversal)",
      "Drop-Base-Rally (Demand reversal)"
    ]
  }
];

const fundamentals: LibraryItem[] = [
  {
    title: "Central Banks & Rates",
    content: "Central banks (like the Fed, ECB, BOE) control monetary policy. Higher interest rates generally attract foreign investment, increasing demand and the value of the currency.",
    icon: Landmark,
    image: "/assets/images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1611974714608-6600c3247edc?auto=format&fit=crop&q=80&w=800",
    tradingViewSymbol: "ECONOMICS:USINTR",
    category: "fundamentals",
    masteryCount: 8200,
    hasAudio: true,
    caseStudy: {
      title: "The 2023 Banking Crisis",
      description: "How the Fed's rapid rate hikes impacted global liquidity and forced a pivot in market sentiment.",
      result: "USD strength peaked as safe-haven flows dominated, followed by a sharp correction as 'pivot' talk began."
    },
    details: [
      "Hawkish: Favoring higher rates (Bullish)",
      "Dovish: Favoring lower rates (Bearish)",
      "Quantitative Easing (QE): Printing money",
      "Quantitative Tightening (QT): Reducing money supply"
    ]
  },
  {
    title: "Bond Yields & Currency",
    content: "Currency pairs often track government bond yields. For example, if US 10-Year Treasury yields rise faster than Japanese yields, USD/JPY typically goes up.",
    icon: TrendingUp,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "sma",
    category: "fundamentals",
    masteryCount: 6400,
    hasAudio: true,
    details: [
      "Yield Spread: Difference between two countries' yields",
      "Rising Yields = Stronger Currency",
      "Safe Haven Bonds: US Treasuries, Bunds, JGBs",
      "Inverted Yield Curve: Recession warning"
    ]
  }
];

const psychology: LibraryItem[] = [
  {
    title: "Position Sizing Math",
    content: "Never guess your lot size. Formula: (Account Balance * Risk %) / Stop Loss in Pips = Lot Size. This ensures you always lose exactly 1% (or your chosen risk) regardless of the stop loss width.",
    icon: Calculator,
    image: "/assets/images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800",
    category: "psychology",
    masteryCount: 12400,
    hasAudio: true,
    details: [
      "Risk Amount = Balance * Risk%",
      "Pip Value = (1 Pip / Exchange Rate) * Lot Size",
      "Lot Size = Risk Amount / (SL Pips * Pip Value)",
      "Consistency is more important than size"
    ]
  },
  {
    title: "Expected Value (EV)",
    content: "A professional trader's edge. EV = (Win Rate * Average Win) - (Loss Rate * Average Loss). If your EV is positive, you will make money over a large sample size of trades.",
    icon: LineChart,
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
    category: "psychology",
    masteryCount: 9800,
    hasAudio: true,
    details: [
      "Win Rate: Percentage of winning trades",
      "Risk:Reward Ratio: Average win vs average loss",
      "The Gambler's Ruin: Over-leveraging leads to zero",
      "Sample Size: Need 100+ trades to verify edge"
    ]
  }
];

const advanced: LibraryItem[] = [
  {
    title: "Market Structure (BOS & CHoCH)",
    content: "The foundation of price action. Break of Structure (BOS) confirms trend continuation. Change of Character (CHoCH) signals a potential trend reversal. Always trade with the higher timeframe structure.",
    icon: Network,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1611974714608-6600c3247edc?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "smc",
    category: "advanced",
    masteryCount: 21500,
    hasAudio: true,
    checklist: [
      "Identify HTF Trend",
      "Locate Liquidity Pools",
      "Wait for Sweep",
      "Confirm CHoCH on LTF",
      "Entry at Order Block"
    ],
    details: [
      "HH/HL: Bullish Structure",
      "LH/LL: Bearish Structure",
      "BOS: Break of Structure (Continuation)",
      "CHoCH: Change of Character (Reversal)"
    ]
  },
  {
    title: "Order Blocks (OB)",
    content: "The last opposing candle before a strong impulsive move that breaks structure. Institutions leave pending orders here. When price returns to the OB, it often triggers a strong reaction.",
    icon: Layers,
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    chartExample: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800",
    mockIndicator: "smc",
    category: "advanced",
    masteryCount: 18700,
    hasAudio: true,
    details: [
      "Bullish OB: Last down candle before up move",
      "Bearish OB: Last down candle before down move",
      "Mitigation: When price returns to fill orders",
      "Unmitigated: Fresh zone with high probability"
    ]
  }
];

const quizzes: Record<string, QuizQuestion[]> = {
  basics: [
    {
      question: "What is the largest financial market in the world?",
      options: ["Stock Market", "Forex Market", "Crypto Market", "Bond Market"],
      correctAnswer: 1,
      explanation: "The Forex market is the largest, with over $6 trillion traded daily."
    },
    {
      question: "Which currency pair is considered a 'Major'?",
      options: ["EUR/GBP", "USD/JPY", "AUD/NZD", "GBP/JPY"],
      correctAnswer: 1,
      explanation: "Major pairs always contain the US Dollar (USD) paired with another major currency."
    },
    {
      question: "What is a 'Pip' in Forex trading?",
      options: ["Percentage in Point", "Price in Profit", "Point in Percentage", "Price in Point"],
      correctAnswer: 0,
      explanation: "A Pip stands for 'Percentage in Point' and is the smallest price move."
    }
  ],
  indicators: [
    {
      question: "What does an RSI value above 70 typically indicate?",
      options: ["Oversold", "Overbought", "Strong Trend", "Low volati"],
      correctAnswer: 1,
      explanation: "An RSI above 70 suggests the asset may be overbought and due for a correction."
    },
    {
      question: "Which indicator uses standard deviations to measure volati?",
      options: ["MACD", "RSI", "Bollinger Bands", "Moving Average"],
      correctAnswer: 2,
      explanation: "Bollinger Bands use standard deviations around a moving average to visualize volati."
    }
  ],
  strategies: [
    {
      question: "What does 'BOS' stand for in SMC?",
      options: ["Break of Support", "Break of Structure", "Buy on Strength", "Bank Order Selection"],
      correctAnswer: 1,
      explanation: "Break of Structure (BOS) confirms the continuation of a trend."
    },
    {
      question: "What is an 'Order Block'?",
      options: ["A group of retail orders", "Institutional footprint of pending orders", "A technical glitch", "A specific candlestick pattern"],
      correctAnswer: 1,
      explanation: "Order Blocks represent areas where institutions have placed significant orders."
    }
  ],
  fundamentals: [
    {
      question: "What does a 'Hawkish' central bank favor?",
      options: ["Lower interest rates", "Higher interest rates", "No change", "Printing more money"],
      correctAnswer: 1,
      explanation: "Hawkish sentiment favors higher interest rates to combat inflation."
    }
  ]
};

const tools: LibraryItem[] = [
  {
    title: "Position Sizing Master",
    content: "Risk management is the only thing you can truly control in trading. Use this calculator to ensure you never risk more than your plan allows.",
    icon: Calculator,
    image: "/assets/images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800",
    category: "tools",
    masteryCount: 15600,
    hasCalculator: true,
    details: [
      "Calculate exact lot sizes",
      "Manage account risk percentage",
      "Understand pip value dynamics",
      "Avoid emotional over-leveraging"
    ]
  },
  {
    title: "Market Correlation Matrix",
    content: "Understand how different assets move in relation to each other. High positive correlation means they move together; negative means they move opposite.",
    icon: ArrowLeftRight,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    category: "tools",
    masteryCount: 8900,
    details: [
      "EUR/USD and USD/CHF (Negative)",
      "AUD/USD and Gold (Positive)",
      "USD/CAD and Oil (Negative)",
      "Avoid doubling risk on correlated pairs"
    ]
  },
  {
    title: "eco cal Sync",
    content: "Stay ahead of high-impact news events. Central bank meetings, NFP, and CPI data are the primary drivers of market volati.",
    icon: Calendar,
    image: "/assets/images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=800",
    category: "tools",
    masteryCount: 11200,
    details: [
      "Red Folder: High volati",
      "Orange Folder: Medium volati",
      "Yellow Folder: Low volati",
      "Don't trade 30 mins before/after high impact"
    ]
  }
];

const candlestickPatterns: LibraryItem[] = [
  {
    title: 'Doji',
    content: 'A Doji candlestick forms when the opening and closing prices are virtually equal, indicating indecision between buyers and sellers.',
    howToUse: 'Look for Dojis at the end of strong trends. A Doji after a long uptrend suggests the bulls are losing steam. Wait for a confirmation candle (a bearish one) before entering a short position.',
    image: '/assets/picsum.photos/seed/doji/800/600',
    category: 'candlestick',
    mockIndicator: 'doji',
    icon: BarChart3,
    details: ['Indicates market indecision', 'Opening and closing prices are equal', 'Often signals a potential reversal', 'Most effective when found at support/resistance levels']
  },
  {
    title: 'Hammer',
    content: 'A bullish reversal pattern that forms during a downtrend. It has a small body and a long lower wick, at least twice the size of the body.',
    howToUse: 'The Hammer shows that sellers pushed the price down, but buyers stepped in to push it back up near the open. Enter on the break of the Hammer\'s high, with a stop loss below the lower wick.',
    image: '/assets/picsum.photos/seed/hammer/800/600',
    category: 'candlestick',
    mockIndicator: 'hammer',
    icon: BarChart3,
    details: ['Bullish reversal signal', 'Small upper body, long lower wick', 'Forms at the bottom of a downtrend', 'Confirmation by next candle is recommended']
  },
  {
    title: 'Shooting Star',
    content: 'A bearish reversal pattern that forms during an uptrend. It has a small lower body and a long upper wick.',
    howToUse: 'The Shooting Star indicates that buyers tried to push the price higher but failed. It\'s a sign of exhaustion. Enter short when the next candle closes below the Shooting Star\'s body.',
    image: '/assets/picsum.photos/seed/shootingstar/800/600',
    category: 'candlestick',
    mockIndicator: 'shooting_star',
    icon: BarChart3,
    details: ['Bearish reversal signal', 'Small lower body, long upper wick', 'Forms at the top of an uptrend', 'High volume on the wick increases reliability']
  },
  {
    title: 'Morning Star',
    content: 'A three-candle bullish reversal pattern. It consists of a long bearish candle, a small-bodied candle (star), and a long bullish candle.',
    howToUse: 'The "star" indicates the downtrend is losing momentum. The third candle confirms the reversal. Enter long at the close of the third candle.',
    image: '/assets/picsum.photos/seed/morningstar/800/600',
    category: 'candlestick',
    mockIndicator: 'morning_star',
    icon: BarChart3,
    details: ['Strong bullish reversal', 'Three-candle formation', 'Middle candle shows indecision', 'Third candle must close above the midpoint of the first']
  },
  {
    title: 'Evening Star',
    content: 'A three-candle bearish reversal pattern. It consists of a long bullish candle, a small-bodied candle, and a long bearish candle.',
    howToUse: 'The opposite of the Morning Star. It signals the end of an uptrend. The third bearish candle should close deep into the body of the first bullish candle.',
    image: '/assets/picsum.photos/seed/eveningstar/800/600',
    category: 'candlestick',
    mockIndicator: 'evening_star',
    icon: BarChart3,
    details: ['Strong bearish reversal', 'Three-candle formation', 'Signals top exhaustion', 'Volume typically increases on the third candle']
  },
  {
    title: 'Bullish Engulfing',
    content: 'A two-candle pattern where a small bearish candle is completely "engulfed" by a larger bullish candle.',
    howToUse: 'This shows a sudden shift in sentiment from bearish to bullish. The larger the second candle, the more significant the reversal. Enter long at the close of the engulfing candle.',
    image: '/assets/picsum.photos/seed/bullengulf/800/600',
    category: 'candlestick',
    mockIndicator: 'bullish_engulfing',
    icon: BarChart3,
    details: ['Powerful bullish reversal', 'Second candle body covers first', 'Higher volume on second candle is better', 'Most reliable at major support zones']
  },
  {
    title: 'Bearish Engulfing',
    content: 'A two-candle pattern where a small bullish candle is completely engulfed by a larger bearish candle.',
    howToUse: 'Indicates that sellers have completely overwhelmed buyers. It\'s a strong signal to exit longs or enter shorts. Confirmation by a break of the low is ideal.',
    image: '/assets/picsum.photos/seed/bearengulf/800/600',
    category: 'candlestick',
    mockIndicator: 'bearish_engulfing',
    icon: BarChart3,
    details: ['Powerful bearish reversal', 'Second candle body covers first', 'Signals a shift in control to sellers', 'Often occurs at resistance levels']
  },
  {
    title: 'Harami',
    content: 'A two-candle pattern where a small candle is contained within the body of the previous large candle. Can be bullish or bearish.',
    howToUse: 'Harami means "pregnant" in Japanese. It signals a contraction in volati and a potential breakout or reversal. Wait for the price to break the high/low of the mother candle.',
    image: '/assets/picsum.photos/seed/harami/800/600',
    category: 'candlestick',
    mockIndicator: 'harami',
    icon: BarChart3,
    details: ['volati contraction signal', 'Small candle inside large candle', 'Indicates potential trend change', 'Requires breakout confirmation']
  },
  {
    title: 'Piercing Line',
    content: 'A bullish reversal pattern where a bearish candle is followed by a bullish candle that opens lower but closes above the midpoint of the first.',
    howToUse: 'Shows that buyers are fighting back after a gap down. The deeper the second candle pierces the first, the stronger the signal.',
    image: '/assets/picsum.photos/seed/piercing/800/600',
    category: 'candlestick',
    mockIndicator: 'piercing_line',
    icon: BarChart3,
    details: ['Bullish reversal pattern', 'Second candle closes >50% of first', 'Occurs after a downtrend', 'Gap down at open is required']
  },
  {
    title: 'Dark Cloud Cover',
    content: 'A bearish reversal pattern where a bullish candle is followed by a bearish candle that opens higher but closes below the midpoint of the first.',
    howToUse: 'The bearish version of the Piercing Line. It suggests that the uptrend is failing. Look for this at resistance levels.',
    image: '/assets/picsum.photos/seed/darkcloud/800/600',
    category: 'candlestick',
    mockIndicator: 'dark_cloud_cover',
    icon: BarChart3,
    details: ['Bearish reversal pattern', 'Second candle closes <50% of first', 'Occurs after an uptrend', 'Gap up at open is required']
  },
  {
    title: 'Tweezer Tops',
    content: 'Two or more candles with matching highs, indicating a strong resistance level.',
    howToUse: 'Tweezer Tops show that the market tried to break a level twice and failed both times. This creates a "double top" on lower timeframes.',
    image: '/assets/picsum.photos/seed/tweezer/800/600',
    category: 'candlestick',
    mockIndicator: 'tweezer_tops',
    icon: BarChart3,
    details: ['Bearish reversal signal', 'Matching highs', 'Indicates strong resistance', 'Most effective on higher timeframes']
  },
  {
    title: 'Tweezer Bottoms',
    content: 'Two or more candles with matching lows, indicating a strong support level.',
    howToUse: 'Shows that sellers were unable to push the price lower on multiple attempts. A great place to look for long entries with tight stops.',
    image: '/assets/picsum.photos/seed/tweezerbot/800/600',
    category: 'candlestick',
    mockIndicator: 'tweezer_bottoms',
    icon: BarChart3,
    details: ['Bullish reversal signal', 'Matching lows', 'Indicates strong support', 'Reliability increases with longer wicks']
  },
  {
    title: 'Marubozu',
    content: 'A candle with no wicks (or very small ones), indicating that the price moved strongly in one direction from open to close.',
    howToUse: 'A bullish Marubozu shows total control by buyers. It often signals the start of a new trend or the continuation of an existing one.',
    image: '/assets/picsum.photos/seed/marubozu/800/600',
    category: 'candlestick',
    mockIndicator: 'marubozu',
    icon: BarChart3,
    details: ['Strong momentum signal', 'No upper or lower wicks', 'Indicates conviction', 'Can be bullish or bearish']
  },
  {
    title: 'Spinning Top',
    content: 'A candle with a small body and long upper and lower wicks, indicating extreme indecision.',
    howToUse: 'Similar to a Doji but with a slightly larger body. It shows that both buyers and sellers were active but neither could gain control. Wait for a breakout.',
    image: '/assets/picsum.photos/seed/spinning/800/600',
    category: 'candlestick',
    mockIndicator: 'spinning_top',
    icon: BarChart3,
    details: ['Indecision pattern', 'Small body, long wicks', 'Neutral signal on its own', 'Context of the trend is key']
  },
  {
    title: 'Three White Soldiers',
    content: 'A bullish reversal pattern consisting of three consecutive long bullish candles with small wicks.',
    howToUse: 'This is a very strong signal that a downtrend has ended and a new uptrend has begun. Avoid entering if the candles are too large (overextended).',
    image: '/assets/picsum.photos/seed/soldiers/800/600',
    category: 'candlestick',
    mockIndicator: 'three_white_soldiers',
    icon: BarChart3,
    details: ['Strong bullish reversal', 'Three consecutive green candles', 'Each opens within the previous body', 'Indicates strong buying pressure']
  },
  {
    title: 'Three Black Crows',
    content: 'A bearish reversal pattern consisting of three consecutive long bearish candles with small wicks.',
    howToUse: 'The bearish equivalent of Three White Soldiers. It signals a major shift in power to the sellers. Look for a pullback to enter short.',
    image: '/assets/picsum.photos/seed/crows/800/600',
    category: 'candlestick',
    mockIndicator: 'three_black_crows',
    icon: BarChart3,
    details: ['Strong bearish reversal', 'Three consecutive red candles', 'Each opens within the previous body', 'Indicates aggressive selling']
  }
];

const chartPatterns: LibraryItem[] = [
  {
    title: 'Head and Shoulders',
    content: 'A reversal pattern consisting of a peak (shoulder), a higher peak (head), and another lower peak (shoulder).',
    howToUse: 'Draw a "neckline" connecting the lows. Enter short when the price breaks and closes below the neckline. The target is the distance from the head to the neckline.',
    image: '/assets/picsum.photos/seed/hs/800/600',
    category: 'chart',
    mockIndicator: 'head_shoulders',
    icon: LineChart,
    details: ['Major bearish reversal', 'Three-peak structure', 'Neckline break is the trigger', 'Volume usually drops on the right shoulder']
  },
  {
    title: 'Double Top',
    content: 'A bearish reversal pattern that looks like the letter "M". It shows two failed attempts to break a resistance level.',
    howToUse: 'Wait for the price to break the "valley" (support) between the two tops. This confirms the pattern. Target is the height of the pattern.',
    image: '/assets/picsum.photos/seed/doubletop/800/600',
    category: 'chart',
    mockIndicator: 'double_top',
    icon: LineChart,
    details: ['Bearish reversal pattern', 'Two peaks at similar levels', 'Confirmed by support break', 'Common at major trend ends']
  },
  {
    title: 'Double Bottom',
    content: 'A bullish reversal pattern that looks like the letter "W". It shows two failed attempts to break a support level.',
    howToUse: 'The opposite of a Double Top. Enter long when the price breaks the resistance level between the two bottoms.',
    image: '/assets/picsum.photos/seed/doublebot/800/600',
    category: 'chart',
    mockIndicator: 'double_bottom',
    icon: LineChart,
    details: ['Bullish reversal pattern', 'Two troughs at similar levels', 'Confirmed by resistance break', 'Signals a shift from bear to bull']
  },
  {
    title: 'Triple Top',
    content: 'A bearish reversal pattern consisting of three peaks at roughly the same level.',
    howToUse: 'Similar to a Double Top but even stronger. It shows the market tried three times to break higher and failed. Enter on the break of the support line.',
    image: '/assets/picsum.photos/seed/tripletop/800/600',
    category: 'chart',
    mockIndicator: 'triple_top',
    icon: LineChart,
    details: ['Strong bearish reversal', 'Three peaks at resistance', 'Indicates major exhaustion', 'Volume often declines on each peak']
  },
  {
    title: 'Triple Bottom',
    content: 'A bullish reversal pattern consisting of three troughs at roughly the same level.',
    howToUse: 'A very reliable bullish signal. It indicates that the floor is solid. Enter long when the resistance line (the peaks between troughs) is broken.',
    image: '/assets/picsum.photos/seed/triplebot/800/600',
    category: 'chart',
    mockIndicator: 'triple_bottom',
    icon: LineChart,
    details: ['Strong bullish reversal', 'Three troughs at support', 'Indicates accumulation', 'Breakout with high volume is ideal']
  },
  {
    title: 'Rising Wedge',
    content: 'A bearish pattern where the price consolidates between two upward-sloping, converging lines.',
    howToUse: 'Despite the upward slope, this is a bearish pattern because the highs are rising slower than the lows. Enter short on a break of the lower support line.',
    image: '/assets/picsum.photos/seed/risingwedge/800/600',
    category: 'chart',
    mockIndicator: 'rising_wedge',
    icon: LineChart,
    details: ['Bearish reversal or continuation', 'Converging upward lines', 'Indicates weakening momentum', 'Target is the start of the wedge']
  },
  {
    title: 'Falling Wedge',
    content: 'A bullish pattern where the price consolidates between two downward-sloping, converging lines.',
    howToUse: 'A bullish pattern. It shows that sellers are losing their grip. Enter long on a break of the upper resistance line.',
    image: '/assets/picsum.photos/seed/fallingwedge/800/600',
    category: 'chart',
    mockIndicator: 'falling_wedge',
    icon: LineChart,
    details: ['Bullish reversal or continuation', 'Converging downward lines', 'Indicates selling exhaustion', 'Often leads to explosive breakouts']
  },
  {
    title: 'Bull Flag',
    content: 'A bullish continuation pattern that forms after a sharp price move up (the pole), followed by a small downward-sloping consolidation (the flag).',
    howToUse: 'Flags are high-probability setups. Enter long when the price breaks the upper boundary of the flag. Target is the length of the pole.',
    image: '/assets/picsum.photos/seed/bullflag/800/600',
    category: 'chart',
    mockIndicator: 'bull_flag',
    icon: LineChart,
    details: ['Bullish continuation', 'Sharp move up + consolidation', 'High probability setup', 'Volume should dry up during the flag']
  },
  {
    title: 'Bear Flag',
    content: 'A bearish continuation pattern that forms after a sharp move down, followed by a small upward-sloping consolidation.',
    howToUse: 'The bearish version of the Bull Flag. Enter short when the price breaks the lower boundary of the flag.',
    image: '/assets/picsum.photos/seed/bearflag/800/600',
    category: 'chart',
    mockIndicator: 'bear_flag',
    icon: LineChart,
    details: ['Bearish continuation', 'Sharp move down + consolidation', 'Indicates a pause before more selling', 'Target is the length of the pole']
  },
  {
    title: 'Pennant',
    content: 'A continuation pattern that looks like a small symmetrical triangle following a strong move.',
    howToUse: 'Pennants are very short-term patterns. They indicate a brief pause in a strong trend. Enter on the breakout in the direction of the previous trend.',
    image: '/assets/picsum.photos/seed/pennant/800/600',
    category: 'chart',
    mockIndicator: 'pennant',
    icon: LineChart,
    details: ['Continuation pattern', 'Small triangle after big move', 'Very short duration (1-3 weeks)', 'High volume on breakout']
  },
  {
    title: 'Symmetrical Triangle',
    content: 'A neutral pattern where the price makes lower highs and higher lows, converging to a point.',
    howToUse: 'Wait for a breakout in either direction. The direction of the breakout usually indicates the next major move. Use volume to confirm.',
    image: '/assets/picsum.photos/seed/symtri/800/600',
    category: 'chart',
    mockIndicator: 'sym_triangle',
    icon: LineChart,
    details: ['Neutral consolidation pattern', 'Lower highs and higher lows', 'Breakout direction is key', 'Target is the height of the triangle']
  },
  {
    title: 'Ascending Triangle',
    content: 'A bullish pattern with a flat resistance line and an upward-sloping support line.',
    howToUse: 'Buyers are becoming more aggressive, pushing lows higher. Enter long when the flat resistance line is broken with high volume.',
    image: '/assets/picsum.photos/seed/asctri/800/600',
    category: 'chart',
    mockIndicator: 'asc_triangle',
    icon: LineChart,
    details: ['Bullish continuation/reversal', 'Flat top, rising bottom', 'Indicates accumulation', 'Breakout usually happens to the upside']
  },
  {
    title: 'Descending Triangle',
    content: 'A bearish pattern with a flat support line and a downward-sloping resistance line.',
    howToUse: 'Sellers are becoming more aggressive. Enter short when the flat support line is broken.',
    image: '/assets/picsum.photos/seed/desctri/800/600',
    category: 'chart',
    mockIndicator: 'desc_triangle',
    icon: LineChart,
    details: ['Bearish continuation/reversal', 'Flat bottom, falling top', 'Indicates distribution', 'Breakout usually happens to the downside']
  },
  {
    title: 'Cup and Handle',
    content: 'A bullish continuation pattern that looks like a cup with a small handle on the right side.',
    howToUse: 'The "cup" shows a rounding bottom, and the "handle" is a small consolidation. Enter long when the price breaks above the handle\'s resistance.',
    image: '/assets/picsum.photos/seed/cuphandle/800/600',
    category: 'chart',
    mockIndicator: 'cup_handle',
    icon: LineChart,
    details: ['Major bullish continuation', 'Rounding bottom + consolidation', 'Can take months to form', 'Handle should not drop >50% of cup']
  }
];

const newsData: LibraryItem[] = [
  {
    title: 'Forex News Basics',
    content: 'Forex news refers to economic, political, and social events that impact currency values. Traders use an eco cal to track these releases.',
    howToUse: 'Monitor the eco cal daily. News can cause extreme volati, so many traders avoid trading during high-impact releases.',
    image: '/assets/picsum.photos/seed/news/800/600',
    videoUrl: '/assets/youtu.be/x7Ki7QV7USU',
    category: 'news',
    icon: Globe,
    details: ['Economic indicators (GDP, CPI)', 'Central Bank meetings', 'Geopolitical events', 'Market sentiment shifts']
  },
  {
    title: 'High Impact (Red Folder)',
    content: 'Red folders represent high-impact news events that are expected to cause significant market volati. These are the most important events for traders.',
    howToUse: 'Be extremely cautious. Spreads can widen and slippage is common. Examples include Interest Rate decisions and NFP.',
    image: '/assets/picsum.photos/seed/redfolder/800/600',
    videoUrl: '/assets/youtube.com/shorts/r__9B1SPDsA',
    category: 'news',
    icon: ShieldAlert,
    details: ['Highest volati potential', 'Interest Rate decisions', 'Employment data (NFP)', 'GDP releases']
  },
  {
    title: 'Medium Impact (Orange Folder)',
    content: 'Orange folders represent medium-impact news. They can cause moderate volati but are generally less explosive than red folders.',
    howToUse: 'Useful for confirming trends or providing minor pullbacks. Often includes secondary economic data or minor central bank speeches.',
    image: '/assets/picsum.photos/seed/orangefolder/800/600',
    videoUrl: '/assets/youtu.be/P2s6z8g9k1w?si=u8W9zH2KjLp9M1x3',
    category: 'news',
    icon: AlertTriangle,
    details: ['Moderate volati', 'Consumer confidence', 'Manufacturing data', 'Minor speeches']
  },
  {
    title: 'Low Impact (Yellow Folder)',
    content: 'Yellow folders represent low-impact news. These events rarely cause significant price movement on their own.',
    howToUse: 'Generally ignored by day traders, but can add to the overall fundamental picture over time.',
    image: '/assets/picsum.photos/seed/yellowfolder/800/600',
    videoUrl: '/assets/youtu.be/w8z9k1w2q6z?si=v9W9zH2KjLp9M1x4',
    category: 'news',
    icon: Info,
    details: ['Minimal volati', 'Low-tier economic data', 'Routine reports', 'Minor indicators']
  },
  {
    title: 'Non-Farm Payrolls (NFP)',
    content: 'The NFP is one of the most anticipated news events in the Forex market. It measures the number of jobs added in the US (excluding farm workers).',
    howToUse: 'Released on the first Friday of every month. It often causes massive swings in USD pairs. Traders look for deviations from the forecast.',
    image: '/assets/picsum.photos/seed/nfp/800/600',
    videoUrl: '/assets/youtu.be/qGaFhPAQsxg',
    category: 'news',
    icon: Users,
    details: ['Released monthly', 'Impacts USD pairs', 'Measures employment health', 'Highly volatile']
  },
  {
    title: 'Consumer Price Index (CPI)',
    content: 'CPI measures the average change over time in the prices paid by consumers for a representative basket of goods and services. It is the primary measure of inflation.',
    howToUse: 'High CPI usually leads to higher interest rates, which can strengthen a currency. Low CPI suggests deflationary pressure.',
    image: '/assets/picsum.photos/seed/cpi/800/600',
    videoUrl: '/assets/youtu.be/oRdLvp6H3CU',
    category: 'news',
    icon: TrendingUp,
    details: ['Primary inflation gauge', 'Impacts interest rate policy', 'Monthly release', 'Core CPI excludes food/energy']
  },
  {
    title: 'FOMC & Interest Rates',
    content: 'The Federal Open Market Committee (FOMC) sets the interest rates for the US. Changes in rates directly affect the value of the Dollar.',
    howToUse: 'Higher rates usually strengthen a currency. The "Dot Plot" and the subsequent press conference are often more important than the rate itself.',
    image: '/assets/picsum.photos/seed/fomc/800/600',
    videoUrl: '/assets/youtu.be/Oz5hNemSdWc',
    category: 'news',
    icon: Landmark,
    details: ['Central Bank policy', 'Interest rate decisions', 'Monetary policy statements', 'Forward guidance']
  },
  {
    title: 'Gross Domestic Product (GDP)',
    content: 'GDP represents the total value of all goods and services produced over a specific time period. It is the broadest measure of economic activity.',
    howToUse: 'Strong GDP growth suggests a healthy economy and can lead to currency appreciation. Negative GDP for two quarters defines a recession.',
    image: '/assets/picsum.photos/seed/gdp/800/600',
    videoUrl: '/assets/youtu.be/_pTkwg6iUV0',
    category: 'news',
    icon: Activity,
    details: ['Economic growth measure', 'Quarterly release', 'Annualized percentage', 'Impacts long-term trends']
  },
  {
    title: 'Producer Price Index (PPI)',
    content: 'PPI measures the average change over time in the selling prices received by domestic producers for their output. It is a leading indicator for CPI.',
    howToUse: 'When producers pay more for goods, they often pass those costs to consumers. Thus, PPI often predicts future CPI trends.',
    image: '/assets/picsum.photos/seed/ppi/800/600',
    videoUrl: '/assets/youtube.com/shorts/D5ndmxdcGNg',
    category: 'news',
    icon: BarChart3,
    details: ['Wholesale inflation', 'Leading indicator for CPI', 'Monthly release', 'Impacts manufacturing sector']
  },
  {
    title: 'Retail Sales',
    content: 'Retail Sales measure the total receipts of retail stores. It is a key indicator of consumer spending, which drives a large part of the economy.',
    howToUse: 'Strong retail sales indicate consumer confidence and economic strength. It is a high-impact event for the USD.',
    image: '/assets/picsum.photos/seed/retailsales/800/600',
    videoUrl: '/assets/youtu.be/xwBPniHN0IY',
    category: 'news',
    icon: DollarSign,
    details: ['Consumer spending gauge', 'High impact on USD', 'Monthly release', 'Core Retail Sales excludes autos']
  },
  {
    title: 'Unemployment Rate',
    content: 'The percentage of the total labor force that is unemployed but actively seeking employment and willing to work.',
    howToUse: 'Lower unemployment is generally bullish for a currency as it suggests economic strength and potential for higher rates.',
    image: '/assets/picsum.photos/seed/unemployment/800/600',
    videoUrl: '/assets/youtu.be/t8VbGwzw-3o',
    category: 'news',
    icon: Users,
    details: ['Labor market health', 'Monthly release', 'Lagging indicator', 'Impacts consumer sentiment']
  }
];

const lucaData: LibraryItem[] = [
  {
    title: 'Layer 1: Data Ingestion',
    content: 'Luca continuously ingests raw tick data, order book depth, and historical price action across multiple assets and exchanges simultaneously.',
    howToUse: 'This layer operates automatically. It ensures that all subsequent analysis is based on the most accurate and up-to-date market information available.',
    image: '/assets/picsum.photos/seed/luca1/800/600',
    category: 'luca',
    icon: Layers,
    details: ['Tick-level data processing', 'Order book depth analysis', 'Cross-exchange aggregation', 'Latency optimization']
  },
  {
    title: 'Layer 2: Noise Filtering',
    content: 'Before analysis begins, Luca applies advanced signal processing to filter out market noise, algorithmic spoofing, and low-volume anomalies.',
    howToUse: 'Rely on Luca to ignore fakeouts and focus only on price movements that have genuine institutional backing.',
    image: '/assets/picsum.photos/seed/luca2/800/600',
    category: 'luca',
    icon: Activity,
    details: ['Spoofing detection', 'Volume-weighted smoothing', 'Anomaly rejection', 'Signal-to-noise enhancement']
  },
  {
    title: 'Layer 3: Market Structure',
    content: 'Luca maps the core market structure, identifying higher highs, higher lows, breaks of structure (BOS), and changes of character (CHOCH).',
    howToUse: 'Use Luca\'s structure mapping to determine the true directional bias of the market, regardless of short-term fluctuations.',
    image: '/assets/picsum.photos/seed/luca3/800/600',
    category: 'luca',
    icon: LineChart,
    details: ['BOS & CHOCH detection', 'Trend validation', 'Swing point mapping', 'Fractal structure analysis']
  },
  {
    title: 'Layer 4: Liquidity Mapping',
    content: 'This layer identifies where retail stop losses and pending orders are clustered, creating a heatmap of potential liquidity sweeps.',
    howToUse: 'Anticipate price moving towards these liquidity pools. Avoid placing your stops in these obvious retail zones.',
    image: '/assets/picsum.photos/seed/luca4/800/600',
    category: 'luca',
    icon: Compass,
    details: ['Stop-loss cluster detection', 'Inducement mapping', 'Liquidity void identification', 'Sweep probability scoring']
  },
  {
    title: 'Layer 5: Order Block Detection',
    content: 'Luca pinpoints institutional order blocks—the last opposing candles before significant momentum shifts—where smart money accumulated positions.',
    howToUse: 'Look for price to retrace to these order blocks for high-probability, low-risk entry opportunities.',
    image: '/assets/picsum.photos/seed/luca5/800/600',
    category: 'luca',
    icon: Target,
    details: ['Bullish/Bearish OBs', 'Mitigation tracking', 'Order block refinement', 'Volume validation']
  },
  {
    title: 'Layer 6: Volume Profile',
    content: 'Analyzing traded volume at specific price levels (rather than time), Luca identifies the Point of Control (POC) and Value Areas.',
    howToUse: 'Use the POC as a strong magnet for price and Value Area boundaries as dynamic support and resistance.',
    image: '/assets/picsum.photos/seed/luca6/800/600',
    category: 'luca',
    icon: BarChart3,
    details: ['Point of Control (POC)', 'Value Area High/Low', 'Volume node analysis', 'Auction market theory']
  },
  {
    title: 'Layer 7: Multi-Timeframe',
    content: 'Luca aligns data from the monthly down to the 1-minute chart, ensuring that micro-executions are in harmony with macro trends.',
    howToUse: 'Never trade against the higher timeframe trend. Luca ensures your lower timeframe entries have higher timeframe backing.',
    image: '/assets/picsum.photos/seed/luca7/800/600',
    category: 'luca',
    icon: Clock,
    details: ['Top-down analysis', 'Timeframe fractal alignment', 'Macro trend validation', 'Micro entry precision']
  },
  {
    title: 'Layer 8: Retail Sentiment',
    content: 'By analyzing broker positioning data and funding rates, Luca gauges whether the retail majority is overwhelmingly long or short.',
    howToUse: 'Trade contrarian to extreme retail sentiment. If 80% of retail is long, look for institutional short setups.',
    image: '/assets/picsum.photos/seed/luca8/800/600',
    category: 'luca',
    icon: Users,
    details: ['Long/Short ratios', 'Funding rate divergence', 'Crowd psychology', 'Contrarian signaling']
  },
  {
    title: 'Layer 9: Institutional Footprints',
    content: 'Luca detects large, anomalous orders that leave "footprints" in the market, such as Fair Value Gaps (FVGs) and imbalances.',
    howToUse: 'Target these imbalances as areas where price is highly likely to return to restore market equilibrium.',
    image: '/assets/picsum.photos/seed/luca9/800/600',
    category: 'luca',
    icon: Network,
    details: ['Fair Value Gaps (FVG)', 'Price imbalances', 'Institutional sponsorship', 'Momentum ignition']
  },
  {
    title: 'Layer 10: Algorithmic Detection',
    content: 'This layer identifies repetitive algorithmic trading patterns, such as TWAP/VWAP execution algorithms used by large funds.',
    howToUse: 'Recognize when an algorithm is actively accumulating or distributing, and ride the algorithmic wave rather than fighting it.',
    image: '/assets/picsum.photos/seed/luca10/800/600',
    category: 'luca',
    icon: BrainCircuit,
    details: ['TWAP/VWAP tracking', 'Algorithmic signatures', 'High-frequency trading (HFT) detection', 'Execution footprints']
  },
  {
    title: 'Layer 11: Macro Overlay',
    content: 'Luca integrates upcoming economic data releases (CPI, NFP, FOMC) and geopolitical events into its technical models.',
    howToUse: 'Luca will warn you of impending high-impact news, advising you to tighten stops or avoid entering new positions.',
    image: '/assets/picsum.photos/seed/luca11/800/600',
    category: 'luca',
    icon: Globe,
    details: ['eco cal integration', 'Event risk scoring', 'News volati prediction', 'Macro correlation']
  },
  {
    title: 'Layer 12: volati Matrix',
    content: 'Luca calculates real-time Average True Range (ATR) and implied volati to understand the current expansion/contraction phase of the market.',
    howToUse: 'Adjust your position sizing and stop losses based on Luca\'s volati readings. Wider stops in high volati, tighter in low.',
    image: '/assets/picsum.photos/seed/luca12/800/600',
    category: 'luca',
    icon: Zap,
    details: ['ATR calculation', 'volati squeeze detection', 'Expansion forecasting', 'Dynamic sizing adjustments']
  },
  {
    title: 'Layer 13: Dynamic S/R',
    content: 'Moving beyond static lines, Luca plots dynamic support and resistance zones based on moving averages, VWAP, and standard deviations.',
    howToUse: 'Use these dynamic zones to trail stop losses or identify areas where trend pullbacks are likely to exhaust.',
    image: '/assets/picsum.photos/seed/luca13/800/600',
    category: 'luca',
    icon: ArrowDownUp,
    details: ['VWAP standard deviations', 'Dynamic moving averages', 'Trend exhaustion zones', 'Mean reversion targets']
  },
  {
    title: 'Layer 14: Confluence Scoring',
    content: 'Luca takes all previous layers and calculates a "Confluence Score." A setup only triggers if multiple independent layers align.',
    howToUse: 'Only take trades with a high confluence score (e.g., OB + FVG + Liquidity Sweep + Trend Alignment).',
    image: '/assets/picsum.photos/seed/luca14/800/600',
    category: 'luca',
    icon: Calculator,
    details: ['Multi-factor alignment', 'Probability weighting', 'Setup grading (A+, A, B)', 'False signal reduction']
  },
  {
    title: 'Layer 15: Pattern Recognition',
    content: 'Luca scans for classic chart patterns (Head & Shoulders, Flags) and candlestick formations, but only validates them if institutional layers agree.',
    howToUse: 'Don\'t trade a pattern just because it looks right. Wait for Luca to confirm it has the volume and order flow to succeed.',
    image: '/assets/picsum.photos/seed/luca15/800/600',
    category: 'luca',
    icon: Eye,
    details: ['Chart pattern validation', 'Candlestick confirmation', 'Contextual pattern scoring', 'Trap avoidance']
  },
  {
    title: 'Layer 16: Risk Optimization',
    content: 'Before execution, Luca calculates the exact position size needed to risk a predefined percentage of your account, factoring in the ATR-based stop loss.',
    howToUse: 'Never manually calculate lot sizes again. Follow Luca\'s risk parameters to ensure long-term survival and consistent growth.',
    image: '/assets/picsum.photos/seed/luca16/800/600',
    category: 'luca',
    icon: ShieldCheck,
    details: ['Automated position sizing', 'Risk-of-ruin calculation', 'Portfolio heat management', 'Asymmetric R:R targeting']
  },
  {
    title: 'Layer 17: Execution Timing',
    content: 'Luca monitors micro-timeframes (seconds/ticks) to pinpoint the exact moment momentum shifts, optimizing the entry price to the pip.',
    howToUse: 'Use Luca\'s execution triggers to avoid entering too early (catching a falling knife) or too late (chasing the move).',
    image: '/assets/picsum.photos/seed/luca17/800/600',
    category: 'luca',
    icon: PlayCircle,
    details: ['Micro-momentum shifts', 'Tick-level entry optimization', 'Slippage reduction', 'Spread analysis']
  },
  {
    title: 'Layer 18: Neural Synthesis',
    content: 'The final layer. Luca uses deep learning to continuously evaluate its own past predictions, adapting its weights and algorithms to changing market conditions.',
    howToUse: 'Trust that Luca is always evolving. What worked in a 2020 bull market is adapted for a 2026 ranging market automatically.',
    image: '/assets/picsum.photos/seed/luca18/800/600',
    category: 'luca',
    icon: Brain,
    details: ['Deep learning adaptation', 'Strategy decay prevention', 'Self-correction algorithms', 'Continuous market alignment']
  }
];

const allItems = [...forexBasics, ...fundamentals, ...indicators, ...strategies, ...psychology, ...advanced, ...tools, ...candlestickPatterns, ...chartPatterns, ...newsData, ...investopediaGlossary, ...babyPipsModules, ...lucaData];

const VisualGuide = React.memo(({ item }: { item: LibraryItem }) => {
  const category = item.category;
  const title = item.title.toLowerCase();

  const renderGuide = () => {
    if (category === 'news') {
      return (
        <svg className="w-full h-full" viewBox="0 0 400 100">
          <motion.circle 
            cx="200" cy="50" r="10" fill="#f43f5e" opacity="0.2"
            animate={{ scale: [1, 4], opacity: [0.2, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.circle 
            cx="200" cy="50" r="10" fill="#f43f5e" opacity="0.4"
            animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
          />
          <motion.path 
            d="M 150 50 L 180 50 L 190 30 L 210 70 L 220 50 L 250 50" 
            fill="none" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.circle cx="200" cy="50" r="4" fill="#f43f5e" />
        </svg>
  );

    }
    if (title.includes('bollinger')) {
      return (
        <svg className="w-full h-full" viewBox="0 0 400 100">
          <motion.path d="M 0 50 Q 50 20 100 50 T 200 50 T 300 50 T 400 50" fill="none" stroke="#4f46e5" strokeWidth="1" opacity="0.3" />
          <motion.path d="M 0 30 Q 50 0 100 30 T 200 30 T 300 30 T 400 30" fill="none" stroke="#4f46e5" strokeWidth="1" opacity="0.3" />
          <motion.path d="M 0 70 Q 50 40 100 70 T 200 70 T 300 70 T 400 70" fill="none" stroke="#4f46e5" strokeWidth="1" opacity="0.3" />
          <motion.path 
            d="M 0 50 Q 50 20 100 50 T 200 50 T 300 50 T 400 50" 
            fill="none" stroke="#4f46e5" strokeWidth="2"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, repeat: Infinity }}
          />
        </svg>
  );

    }
    if (title.includes('rsi') || title.includes('macd')) {
      return (
        <svg className="w-full h-full" viewBox="0 0 400 100">
          <line x1="0" y1="30" x2="400" y2="30" stroke="#ffffff10" strokeDasharray="4" />
          <line x1="0" y1="70" x2="400" y2="70" stroke="#ffffff10" strokeDasharray="4" />
          <motion.path 
            d="M 0 80 L 50 20 L 100 60 L 150 10 L 200 90 L 250 40 L 300 70 L 350 30 L 400 50" 
            fill="none" stroke="#10b981" strokeWidth="2"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 3, repeat: Infinity }}
          />
        </svg>
  );

    }
    if (category === 'strategies' || category === 'advanced') {
      return (
        <svg className="w-full h-full" viewBox="0 0 400 100">
          <rect x="150" y="20" width="100" height="40" fill="#4f46e520" stroke="#4f46e540" strokeDasharray="2" />
          <motion.path 
            d="M 0 80 L 100 80 L 150 40 L 250 40 L 300 10 L 400 10" 
            fill="none" stroke="#ffffff" strokeWidth="2"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.circle cx="150" cy="40" r="4" fill="#ef4444" initial={{ scale: 0 }} animate={{ scale: [0, 1.5, 1] }} transition={{ delay: 1 }} />
        </svg>
  );

    }
    return (
      <svg className="w-full h-full opacity-50" viewBox="0 0 400 100">
        <motion.path 
          d="M 0 80 L 50 20 L 100 70 L 150 10 L 200 60 L 250 30 L 300 80 L 350 10 L 400 50"
          fill="none" stroke="currentColor" strokeWidth="2" className="text-indigo-500"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 3, repeat: Infinity }}
        />
      </svg>
  );

  };

  return (
    <div className="h-32 flex items-center justify-center bg-black/40 rounded-xl overflow-hidden relative">
      {renderGuide()}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.3em]">
          {title.includes('bollinger') ? 'volati Band Dynamics' : 
           title.includes('rsi') ? 'Momentum Oscillator Flow' :
           category === 'strategies' ? 'Market Structure Footprint' : 'Institutional Flow Visualization'}
        </span>
      </div>
    </div>
  );
});

const KnowledgeGapDashboard = React.memo(({ readItems, masteredItems, allItems, isDarkMode }: { readItems: string[], masteredItems: string[], allItems: LibraryItem[], isDarkMode: boolean }) => {
  const categories = ['basics', 'fundamentals', 'indicators', 'strategies', 'psychology', 'advanced', 'tools', 'news'];
  
  const stats = categories.map(cat => {
    const catItems = allItems.filter(i => i.category === cat);
    const completed = catItems.filter(i => readItems.includes(i.title)).length;
    const mastered = catItems.filter(i => masteredItems.includes(i.title)).length;
    const progress = Math.round((completed / catItems.length) * 100) || 0;
    const mastery = Math.round((mastered / catItems.length) * 100) || 0;
    return { cat, progress, mastery, total: catItems.length };
  });

  const weakCategories = stats.filter(s => s.mastery < 50).sort((a, b) => a.mastery - b.mastery);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
      <div className="md:col-span-2 space-y-6">
        <div className={`${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-zinc-200 shadow-sm'} border rounded-3xl p-8`}>
          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'} mb-6 flex items-center gap-2`}>
            <LayoutDashboard className="text-indigo-500" size={24} />
            Knowledge Gap Analysis
          </h3>
          <div className="space-y-6">
            {stats.map(s => (
              <div key={s.cat} className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                  <span className={isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}>{s.cat}</span>
                  <span className="text-indigo-500">{s.mastery}% Mastery</span>
                </div>
                <div className={`h-2 ${isDarkMode ? 'bg-white/5' : 'bg-zinc-100'} rounded-full overflow-hidden`}>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${s.mastery}%` }}
                    className="h-full bg-indigo-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="space-y-6">
        <div className={`${isDarkMode ? 'bg-rose-500/10 border-rose-500/20' : 'bg-rose-50 border-rose-100'} border rounded-3xl p-8`}>
          <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-rose-900'} mb-4 flex items-center gap-2`}>
            <AlertTriangle className="text-rose-500" size={20} />
            Focus Areas
          </h3>
          <div className="space-y-4">
            {weakCategories.slice(0, 3).map(s => (
              <div key={s.cat} className={`p-4 ${isDarkMode ? 'bg-black/40 border-white/5' : 'bg-white border-rose-200 shadow-sm'} rounded-2xl border`}>
                <p className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'} uppercase tracking-wider mb-1`}>{s.cat}</p>
                <p className={`text-[10px] ${isDarkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>Mastery is below 50%. Luca recommends reviewing these concepts.</p>
              </div>
            ))}
          </div>
        </div>
        
        <div className={`${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-100'} border rounded-3xl p-8`}>
          <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-emerald-900'} mb-4 flex items-center gap-2`}>
            <Trophy className="text-emerald-500" size={20} />
            Achievements
          </h3>
          <div className="flex items-center gap-4">
            <div className={`p-3 ${isDarkMode ? 'bg-emerald-500/20' : 'bg-emerald-100'} rounded-2xl`}>
              <Award className="text-emerald-500" size={32} />
            </div>
            <div>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>{masteredItems.length}</p>
              <p className={`text-xs ${isDarkMode ? 'text-zinc-500' : 'text-zinc-500'} uppercase tracking-widest font-bold`}>Concepts Mastered</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

const getPatternImage = (item: LibraryItem, isDarkMode: boolean) => {
  const bg = isDarkMode ? '#141414' : '#f4f4f5';
  const text = isDarkMode ? '#ffffff' : '#18181b';
  const green = '#10b981';
  const red = '#ef4444';
  const line = isDarkMode ? '#3f3f46' : '#d4d4d8';
  const accent = '#6366f1';

  let svgContent = '';

  if (item.category === 'candlestick') {
    const type = item.title.toLowerCase();
    if (type.includes('doji')) {
      svgContent = `<line x1="400" y1="100" x2="400" y2="500" stroke="${text}" stroke-width="8" stroke-linecap="round"/>
                    <line x1="350" y1="300" x2="450" y2="300" stroke="${text}" stroke-width="16" stroke-linecap="round"/>`;
    } else if (type.includes('hammer')) {
      svgContent = `<line x1="400" y1="150" x2="400" y2="500" stroke="${green}" stroke-width="8" stroke-linecap="round"/>
                    <rect x="350" y="150" width="100" height="100" fill="${green}" rx="8"/>`;
    } else if (type.includes('shooting star')) {
      svgContent = `<line x1="400" y1="100" x2="400" y2="450" stroke="${red}" stroke-width="8" stroke-linecap="round"/>
                    <rect x="350" y="350" width="100" height="100" fill="${red}" rx="8"/>`;
    } else if (type.includes('engulfing')) {
      if (type.includes('bullish')) {
        svgContent = `<line x1="300" y1="250" x2="300" y2="450" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                      <rect x="270" y="300" width="60" height="100" fill="${red}" rx="6"/>
                      <line x1="500" y1="150" x2="500" y2="550" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                      <rect x="460" y="200" width="80" height="300" fill="${green}" rx="6"/>`;
      } else {
        svgContent = `<line x1="300" y1="250" x2="300" y2="450" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                      <rect x="270" y="300" width="60" height="100" fill="${green}" rx="6"/>
                      <line x1="500" y1="150" x2="500" y2="550" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                      <rect x="460" y="200" width="80" height="300" fill="${red}" rx="6"/>`;
      }
    } else if (type.includes('morning star')) {
      svgContent = `<line x1="250" y1="150" x2="250" y2="450" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="220" y="150" width="60" height="250" fill="${red}" rx="6"/>
                    <line x1="400" y1="450" x2="400" y2="550" stroke="${text}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="380" y="480" width="40" height="40" fill="${text}" rx="6"/>
                    <line x1="550" y1="200" x2="550" y2="500" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="520" y="250" width="60" height="250" fill="${green}" rx="6"/>`;
    } else if (type.includes('evening star')) {
      svgContent = `<line x1="250" y1="200" x2="250" y2="500" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="220" y="250" width="60" height="250" fill="${green}" rx="6"/>
                    <line x1="400" y1="100" x2="400" y2="200" stroke="${text}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="380" y="130" width="40" height="40" fill="${text}" rx="6"/>
                    <line x1="550" y1="150" x2="550" y2="450" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="520" y="150" width="60" height="250" fill="${red}" rx="6"/>`;
    } else if (type.includes('marubozu')) {
      if (type.includes('bullish')) {
        svgContent = `<rect x="350" y="100" width="100" height="400" fill="${green}" rx="8"/>`;
      } else {
        svgContent = `<rect x="350" y="100" width="100" height="400" fill="${red}" rx="8"/>`;
      }
    } else if (type.includes('spinning top')) {
      svgContent = `<line x1="400" y1="100" x2="400" y2="500" stroke="${text}" stroke-width="8" stroke-linecap="round"/>
                    <rect x="360" y="260" width="80" height="80" fill="${text}" rx="8"/>`;
    } else if (type.includes('harami')) {
      if (type.includes('bullish')) {
        svgContent = `<line x1="300" y1="150" x2="300" y2="550" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                      <rect x="260" y="200" width="80" height="300" fill="${red}" rx="6"/>
                      <line x1="500" y1="300" x2="500" y2="450" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                      <rect x="470" y="330" width="60" height="90" fill="${green}" rx="6"/>`;
      } else {
        svgContent = `<line x1="300" y1="150" x2="300" y2="550" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                      <rect x="260" y="200" width="80" height="300" fill="${green}" rx="6"/>
                      <line x1="500" y1="300" x2="500" y2="450" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                      <rect x="470" y="330" width="60" height="90" fill="${red}" rx="6"/>`;
      }
    } else if (type.includes('piercing')) {
      svgContent = `<line x1="300" y1="150" x2="300" y2="450" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="260" y="150" width="80" height="300" fill="${red}" rx="6"/>
                    <line x1="500" y1="250" x2="500" y2="550" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="460" y="250" width="80" height="250" fill="${green}" rx="6"/>
                    <line x1="200" y1="300" x2="600" y2="300" stroke="${line}" stroke-width="2" stroke-dasharray="10,10"/>`;
    } else if (type.includes('dark cloud')) {
      svgContent = `<line x1="300" y1="250" x2="300" y2="550" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="260" y="250" width="80" height="300" fill="${green}" rx="6"/>
                    <line x1="500" y1="150" x2="500" y2="450" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="460" y="200" width="80" height="250" fill="${red}" rx="6"/>
                    <line x1="200" y1="400" x2="600" y2="400" stroke="${line}" stroke-width="2" stroke-dasharray="10,10"/>`;
    } else if (type.includes('three white soldiers')) {
      svgContent = `<line x1="250" y1="350" x2="250" y2="550" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="220" y="380" width="60" height="150" fill="${green}" rx="6"/>
                    <line x1="400" y1="200" x2="400" y2="420" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="370" y="230" width="60" height="150" fill="${green}" rx="6"/>
                    <line x1="550" y1="50" x2="550" y2="270" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="520" y="80" width="60" height="150" fill="${green}" rx="6"/>`;
    } else if (type.includes('three black crows')) {
      svgContent = `<line x1="250" y1="50" x2="250" y2="250" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="220" y="80" width="60" height="150" fill="${red}" rx="6"/>
                    <line x1="400" y1="200" x2="400" y2="400" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="370" y="230" width="60" height="150" fill="${red}" rx="6"/>
                    <line x1="550" y1="350" x2="550" y2="550" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="520" y="380" width="60" height="150" fill="${red}" rx="6"/>`;
    } else if (type.includes('tweezer bottom')) {
      svgContent = `<line x1="300" y1="150" x2="300" y2="500" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="260" y="150" width="80" height="250" fill="${red}" rx="6"/>
                    <line x1="500" y1="250" x2="500" y2="500" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="460" y="250" width="80" height="150" fill="${green}" rx="6"/>
                    <line x1="200" y1="500" x2="600" y2="500" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else if (type.includes('tweezer top')) {
      svgContent = `<line x1="300" y1="100" x2="300" y2="450" stroke="${green}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="260" y="200" width="80" height="250" fill="${green}" rx="6"/>
                    <line x1="500" y1="100" x2="500" y2="350" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
                    <rect x="460" y="200" width="80" height="150" fill="${red}" rx="6"/>
                    <line x1="200" y1="100" x2="600" y2="100" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else {
      svgContent = `<line x1="400" y1="100" x2="400" y2="500" stroke="${green}" stroke-width="8" stroke-linecap="round"/>
                    <rect x="350" y="200" width="100" height="200" fill="${green}" rx="8"/>`;
    }
  } else if (item.category === 'chart') {
    const type = item.title.toLowerCase();
    if (type.includes('head and shoulders') && !type.includes('inverse')) {
      svgContent = `<path d="M 100 400 L 250 200 L 350 350 L 400 100 L 450 350 L 550 200 L 700 400" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="150" y1="350" x2="650" y2="350" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else if (type.includes('inverse head and shoulders')) {
      svgContent = `<path d="M 100 200 L 250 400 L 350 250 L 400 500 L 450 250 L 550 400 L 700 200" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="150" y1="250" x2="650" y2="250" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else if (type.includes('double top')) {
      svgContent = `<path d="M 150 450 L 300 150 L 400 350 L 500 150 L 650 450" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="200" y1="150" x2="600" y2="150" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>
                    <line x1="200" y1="350" x2="600" y2="350" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else if (type.includes('double bottom')) {
      svgContent = `<path d="M 150 150 L 300 450 L 400 250 L 500 450 L 650 150" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="200" y1="450" x2="600" y2="450" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>
                    <line x1="200" y1="250" x2="600" y2="250" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else if (type.includes('triple top')) {
      svgContent = `<path d="M 100 450 L 250 150 L 325 350 L 400 150 L 475 350 L 550 150 L 700 450" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="150" y1="150" x2="650" y2="150" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else if (type.includes('triple bottom')) {
      svgContent = `<path d="M 100 150 L 250 450 L 325 250 L 400 450 L 475 250 L 550 450 L 700 150" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="150" y1="450" x2="650" y2="450" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else if (type.includes('ascending triangle')) {
      svgContent = `<path d="M 150 450 L 300 150 L 400 350 L 500 150 L 550 250 L 600 150 L 700 100" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="200" y1="150" x2="650" y2="150" stroke="${line}" stroke-width="6"/>
                    <line x1="150" y1="450" x2="650" y2="150" stroke="${line}" stroke-width="6"/>`;
    } else if (type.includes('descending triangle')) {
      svgContent = `<path d="M 150 150 L 300 450 L 400 250 L 500 450 L 550 350 L 600 450 L 700 500" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="200" y1="450" x2="650" y2="450" stroke="${line}" stroke-width="6"/>
                    <line x1="150" y1="150" x2="650" y2="450" stroke="${line}" stroke-width="6"/>`;
    } else if (type.includes('symmetrical triangle')) {
      svgContent = `<path d="M 150 450 L 300 150 L 400 350 L 500 220 L 550 300 L 600 260 L 700 150" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="150" y1="100" x2="650" y2="300" stroke="${line}" stroke-width="6"/>
                    <line x1="150" y1="500" x2="650" y2="300" stroke="${line}" stroke-width="6"/>`;
    } else if (type.includes('bull flag')) {
      svgContent = `<path d="M 100 500 L 300 150 L 400 250 L 450 150 L 550 250 L 700 100" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="250" y1="100" x2="600" y2="200" stroke="${line}" stroke-width="4"/>
                    <line x1="350" y1="300" x2="700" y2="400" stroke="${line}" stroke-width="4"/>`;
    } else if (type.includes('bear flag')) {
      svgContent = `<path d="M 100 100 L 300 450 L 400 350 L 450 450 L 550 350 L 700 500" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="250" y1="500" x2="600" y2="400" stroke="${line}" stroke-width="4"/>
                    <line x1="350" y1="300" x2="700" y2="200" stroke="${line}" stroke-width="4"/>`;
    } else if (type.includes('cup and handle')) {
      svgContent = `<path d="M 150 150 C 150 500, 500 500, 500 150 L 550 250 C 550 300, 650 300, 650 150 L 700 100" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
                    <line x1="100" y1="150" x2="700" y2="150" stroke="${line}" stroke-width="4" stroke-dasharray="10,10"/>`;
    } else {
      svgContent = `<path d="M 100 400 L 250 200 L 400 350 L 550 150 L 700 250" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  }
  
  if (!svgContent) {
    if (item.image && item.image.includes('unsplash.com')) {
      return item.image;
    }
    
    let hash = 0;
    for (let i = 0; i < item.title.length; i++) {
      hash = item.title.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c1 = `hsl(${Math.abs(hash) % 360}, 70%, 60%)`;
    const c2 = `hsl(${(Math.abs(hash) + 40) % 360}, 70%, 50%)`;
    
    svgContent = `
      <defs>
        <linearGradient id="grad_${hash}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${c1};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${c2};stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="800" height="600" fill="url(#grad_${hash})" opacity="0.1"/>
      <circle cx="400" cy="300" r="150" fill="none" stroke="url(#grad_${hash})" stroke-width="20" opacity="0.3"/>
      <rect x="250" y="150" width="300" height="300" fill="none" stroke="url(#grad_${hash})" stroke-width="10" transform="rotate(${hash % 45} 400 300)" opacity="0.3"/>
      <text x="400" y="320" font-family="sans-serif" font-size="80" font-weight="bold" fill="${text}" text-anchor="middle" opacity="0.7">${item.title.substring(0, 2).toUpperCase()}</text>
    `;
  }

  const svgString = `<svg xmlns="/assets/www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
    <rect width="800" height="600" fill="${bg}"/>
    ${svgContent}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
};

export const LibraryView = React.memo(({ onCompleteLesson, isLiteMode = false }: { onCompleteLesson?: () => void, isLiteMode?: boolean }) => {
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'basics' | 'fundamentals' | 'indicators' | 'strategies' | 'psychology' | 'advanced' | 'tools' | 'candlestick' | 'chart' | 'favorites' | 'luca' | 'news'>('basics');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<LibraryItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'flashcards' | 'quiz' | 'dashboard'>('grid');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [checklistProgress, setChecklistProgress] = useState<Record<string, string[]>>({});
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [showQuizResult, setShowQuizResult] = useState(false);
  const [userNotes, setUserNotes] = useState<Record<string, string>>(() => {
    const saved = safeStorage.getItem('jus_library_notes');
    return saved ? JSON.parse(saved) : {};
  });

  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const [readItems, setReadItems] = useState<string[]>(() => {
    const saved = safeStorage.getItem('jus_library_progress');
    return saved ? JSON.parse(saved) : [];
  });

  const [masteredItems, setMasteredItems] = useState<string[]>(() => {
    const saved = safeStorage.getItem('jus_library_mastery');
    return saved ? JSON.parse(saved) : [];
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = safeStorage.getItem('jus_library_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    safeStorage.setItem('jus_library_progress', JSON.stringify(readItems));
  }, [readItems]);

  useEffect(() => {
    safeStorage.setItem('jus_library_mastery', JSON.stringify(masteredItems));
  }, [masteredItems]);

  useEffect(() => {
    safeStorage.setItem('jus_library_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (e: React.MouseEvent, title: string) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    );
  };

  useEffect(() => {
    safeStorage.setItem('jus_library_notes', JSON.stringify(userNotes));
  }, [userNotes]);

  const toggleMastery = (title: string) => {
    setMasteredItems(prev => 
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    );
  };

  const handleAiDeepDive = async (topic: string) => {
    setIsAiLoading(true);
    setAiResponse(null);
    try {
      // Mock logic
      setAiResponse("Backend AI services have been purged in this version.");
    } catch (error) {
      console.error("AI Error:", error);
      setAiResponse("Luca is currently analyzing the markets. Please try again in a moment.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handlePlayAudio = async (topic: string, content: string) => {
    if (isAudioPlaying) {
      setIsAudioPlaying(false);
      return;
    }

    setIsAiLoading(true);
    try {
      // Audio playback removed
      setIsAudioPlaying(true);
    } catch (error) {
      console.error("Audio Error:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleNoteChange = (title: string, note: string) => {
    setUserNotes(prev => ({ ...prev, [title]: note }));
  };

  const toggleRead = (title: string) => {
    const isNowRead = !readItems.includes(title);
    setReadItems(prev => 
      isNowRead ? [...prev, title] : prev.filter(t => t !== title)
    );

    if (isNowRead && onCompleteLesson) {
      onCompleteLesson();
    }
  };

  const toggleChecklistItem = (itemTitle: string, checkTitle: string) => {
    setChecklistProgress(prev => {
      const current = prev[itemTitle] || [];
      const updated = current.includes(checkTitle) 
        ? current.filter(t => t !== checkTitle) 
        : [...current, checkTitle];
      return { ...prev, [itemTitle]: updated };
    });
  };

  const filteredItems = useMemo(() => {
    const items = allItems.filter(item => {
      const searchStr = item.title.toLowerCase();
      const contentStr = item.content.toLowerCase();
      const matchesSearch = searchStr.includes(searchTerm.toLowerCase()) || contentStr.includes(searchTerm.toLowerCase());
      
      if (searchTerm) return matchesSearch;
      if (activeTab === 'favorites') return favorites.includes(item.title);
      return item.category === activeTab;
    });
    return items;
  }, [activeTab, searchTerm, favorites]);

  const progress = useMemo(() => {
    const categoryItems = allItems.filter(i => i.category === activeTab);
    const readInCategory = categoryItems.filter(i => readItems.includes(i.title));
    return Math.round((readInCategory.length / categoryItems.length) * 100) || 0;
  }, [activeTab, readItems]);

  return (
    <div className={`flex-1 px-8 pt-0 pb-8 overflow-y-auto ${isDarkMode ? 'bg-[#0a0a0a] text-zinc-100' : 'bg-zinc-50 text-zinc-900'} transition-colors duration-500 relative`}>
      <div className="max-w-[95%] mx-auto space-y-12">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 ${isDarkMode ? 'bg-indigo-500/20 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'} rounded-xl border`}>
              <BookOpen className="text-indigo-500" size={32} />
            </div>
            <div>
              <h1 className={`text-3xl font-bold font-sans tracking-tight ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Trading Library</h1>
              <p className={`${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'} mt-1`}>Master the markets with our comprehensive educational resources.</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text"
              placeholder="Search concepts, indicators..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full ${isDarkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-sm'} border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-indigo-500/50 transition-all`}
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs & Progress */}
        <div className="flex flex-col gap-8">
          {/* Category Grid */}
          <div className="space-y-4">
            <h2 className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} px-4`}>Categories</h2>

            <motion.div 
              className="flex flex-wrap justify-center gap-4 sm:gap-6 pt-2"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
              }}
              initial="hidden"
              animate="visible"
            >
              {[
                { id: 'basics', label: 'Forex Basics', icon: BookOpen, color: 'indigo' },
                { id: 'fundamentals', label: 'Fundamentals', icon: Landmark, color: 'blue' },
                { id: 'indicators', label: 'Indicators', icon: Activity, color: 'emerald' },
                { id: 'candlestick', label: 'Candlestick Patterns', icon: BarChart3, color: 'orange' },
                { id: 'chart', label: 'Chart Patterns', icon: LineChart, color: 'rose' },
                { id: 'strategies', label: 'Strategies', icon: Target, color: 'amber' },
                { id: 'psychology', label: 'Psychology', icon: BrainCircuit, color: 'purple' },
                { id: 'advanced', label: 'Advanced', icon: Network, color: 'rose' },
                { id: 'tools', label: 'Trader Tools', icon: Calculator, color: 'cyan' },
                { id: 'luca', label: 'Luca AI', icon: Sparkles, color: 'indigo' },
                { id: 'glossary', label: 'Glossary', icon: FileText, color: 'emerald' },
                { id: 'news', label: 'Forex News', icon: Globe, color: 'rose' },
                { id: 'favorites', label: 'Favorites', icon: Star, color: 'yellow' }
              ].map((tab) => (
                <motion.button
                  key={tab.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 }
                  }}
                  whileHover={{ 
                    scale: 1.1, 
                    rotate: 2,
                    transition: { type: "spring", stiffness: 400, damping: 10 }
                  }}
                  whileTap={{ scale: 0.92, rotate: -2 }}
                  transition={{
                    default: { type: "spring", stiffness: 300, damping: 20 },
                    boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                  }}
                  onClick={() => { 
                    setActiveTab(tab.id as any); 
                    setSearchTerm(''); 
                    setViewMode('grid');
                    setTimeout(() => {
                      contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 100);
                  }}
                  className={`group relative aspect-square w-20 sm:w-24 p-2 rounded-3xl font-medium transition-all flex flex-col items-center justify-center gap-1 border-2 bg-black border-${tab.color}-500/40 text-${tab.color}-400 overflow-hidden`}
                  animate={{
                    boxShadow: [
                      `0 0 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(255,255,255,0.05)`,
                      `0 0 30px rgba(255,255,255,0.1), inset 0 0 20px rgba(255,255,255,0.1)`,
                      `0 0 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(255,255,255,0.05)`
                    ]
                  }}
                >
                  {/* Inner Glow Layer */}
                  <div className={`absolute inset-0 bg-gradient-to-br from-${tab.color}-500/20 to-transparent opacity-40 group-hover:opacity-100 transition-opacity`} />
                  
                  {/* Rim Light Effect */}
                  <div className="absolute inset-0 border-t border-l border-white/30 rounded-3xl pointer-events-none" />
                  
                  {/* Glowing Icon */}
                  <tab.icon size={22} className={`relative z-10 text-${tab.color}-400 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]`} /> 
                  
                  {/* Highlighted Name */}
                  <span className="relative z-10 text-[9px] text-center leading-tight px-1 font-bold text-white drop-shadow-[0_0_5px_rgba(0,0,0,1)] uppercase tracking-tighter">
                    {tab.label}
                  </span>

                  {/* Animated Shine Sweep */}
                  <motion.div 
                    className="absolute -inset-full bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100"
                    animate={{
                      left: ['-100%', '100%']
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "linear",
                      repeatDelay: 1
                    }}
                  />
                </motion.button>
              ))}
            </motion.div>
          </div>

          {/* Main Content Area */}
          <div ref={contentRef} className="flex-1 space-y-6">
            {/* View Controls */}
            <div className="flex items-center justify-between bg-white/5 p-2 rounded-2xl border border-white/10 shadow-inner">
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${viewMode === 'grid' ? 'bg-indigo-500 text-white shadow-[0_4px_12px_rgba(99,102,241,0.4)]' : 'text-zinc-500 hover:text-white'}`}
                  title="Grid View"
                >
                  <BarChart3 size={18} />
                  {viewMode === 'grid' && <span className="text-xs font-bold hidden sm:inline">Grid</span>}
                </button>
                <button 
                  onClick={() => setViewMode('flashcards')}
                  className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${viewMode === 'flashcards' ? 'bg-indigo-500 text-white shadow-[0_4px_12px_rgba(99,102,241,0.4)]' : 'text-zinc-500 hover:text-white'}`}
                  title="Flashcards"
                >
                  <Layers size={18} />
                  {viewMode === 'flashcards' && <span className="text-xs font-bold hidden sm:inline">Flashcards</span>}
                </button>
                <button 
                  onClick={() => { setViewMode('quiz'); setCurrentQuizIndex(0); setQuizScore(0); setShowQuizResult(false); }}
                  className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${viewMode === 'quiz' ? 'bg-indigo-500 text-white shadow-[0_4px_12px_rgba(99,102,241,0.4)]' : 'text-zinc-500 hover:text-white'}`}
                  title="Quiz"
                >
                  <Gamepad2 size={18} />
                  {viewMode === 'quiz' && <span className="text-xs font-bold hidden sm:inline">Quiz</span>}
                </button>
                <button 
                  onClick={() => setViewMode('dashboard')}
                  className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${viewMode === 'dashboard' ? 'bg-indigo-500 text-white shadow-[0_4px_12px_rgba(99,102,241,0.4)]' : 'text-zinc-500 hover:text-white'}`}
                  title="Progress"
                >
                  <LayoutDashboard size={18} />
                  {viewMode === 'dashboard' && <span className="text-xs font-bold hidden sm:inline">Stats</span>}
                </button>
              </div>
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2.5 rounded-xl transition-all ${isDarkMode ? 'text-zinc-500 hover:text-white' : 'text-zinc-400 hover:text-zinc-900'}`}
              >
                {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
              </button>
            </div>

            {!searchTerm && (
              <div className="flex items-center gap-6 bg-white/5 p-4 rounded-2xl border border-white/5">
              <div className="flex-1 space-y-2">
                <div className="flex justify-between items-end">
                  <span className={`text-[10px] font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-[0.2em]`}>Category Mastery</span>
                  <span className="text-sm font-mono font-bold text-indigo-400">{progress}%</span>
                </div>
                <div className={`h-2 ${isDarkMode ? 'bg-white/5' : 'bg-zinc-200'} rounded-full overflow-hidden`}>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.4)]"
                  />
                </div>
              </div>
              <div className="flex -space-x-2">
                {allItems.filter(item => item.category === activeTab).slice(0, 3).map((item, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full border-2 ${isDarkMode ? 'border-[#0a0a0a] bg-zinc-800' : 'border-white bg-zinc-200'} flex items-center justify-center overflow-hidden`}>
                    <img src={getPatternImage(item, isDarkMode)} alt="" className="w-full h-full object-cover opacity-50" />
                  </div>
                ))}
                {allItems.filter(item => item.category === activeTab).length > 3 && (
                  <div className={`w-8 h-8 rounded-full border-2 ${isDarkMode ? 'border-[#0a0a0a] bg-zinc-900' : 'border-white bg-zinc-100'} flex items-center justify-center text-[10px] font-bold text-zinc-500`}>
                    +{allItems.filter(item => item.category === activeTab).length - 3}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {viewMode === 'grid' ? (
            <motion.div
              key={activeTab + searchTerm}
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredItems.length > 0 ? filteredItems.map((item, index) => {
                const title = item.title;
                const isRead = readItems.includes(title);
                const isFavorite = favorites.includes(title);
                const isMastered = masteredItems.includes(title);
                
                return (
                  <motion.div
                    key={title}
                    variants={{
                      hidden: { opacity: 0, y: 20, scale: 0.95 },
                      show: { opacity: 1, y: 0, scale: 1 }
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    onClick={() => setSelectedItem(item)}
                    className={`${isDarkMode ? 'bg-[#141414] border-white/5' : 'bg-white border-zinc-200 shadow-sm'} border rounded-3xl overflow-hidden group cursor-pointer transition-all relative flex flex-col shadow-xl ${
                      item.category === 'luca'
                        ? 'hover:shadow-[0_0_40px_rgba(99,102,241,0.6)] hover:border-indigo-500/80 border-indigo-500/40'
                        : 'hover:border-indigo-500/50'
                    }`}
                  >
                    {item.category === 'luca' && (
                      <motion.div 
                        className="absolute inset-0 z-0 opacity-30 pointer-events-none"
                        animate={{
                          background: [
                            'radial-gradient(circle at 0% 0%, rgba(99,102,241,0.8) 0%, transparent 60%)',
                            'radial-gradient(circle at 100% 0%, rgba(168,85,247,0.8) 0%, transparent 60%)',
                            'radial-gradient(circle at 100% 100%, rgba(236,72,153,0.8) 0%, transparent 60%)',
                            'radial-gradient(circle at 0% 100%, rgba(99,102,241,0.8) 0%, transparent 60%)',
                            'radial-gradient(circle at 0% 0%, rgba(99,102,241,0.8) 0%, transparent 60%)',
                          ]
                        }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                      />
                    )}
                    <div className="h-44 overflow-hidden relative z-10">
                      <div className={`absolute inset-0 bg-gradient-to-t ${isDarkMode ? 'from-[#141414]' : 'from-white'} via-transparent to-transparent z-10 opacity-60`} />
                      {item.category === 'luca' ? (
                        <motion.img 
                          src={getPatternImage(item, isDarkMode)} 
                          alt={title} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          animate={isLiteMode ? {} : {
                            scale: [1, 1.15, 1],
                            rotate: [0, 2, 0, -2, 0]
                          }}
                          transition={isLiteMode ? {} : { duration: 15, repeat: Infinity, ease: "easeInOut" }}
                        />
                      ) : (
                        <img 
                          src={getPatternImage(item, isDarkMode)} 
                          alt={title} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      
                      <div className="absolute top-3 left-3 z-20 flex gap-2">
                        <button 
                          onClick={(e) => toggleFavorite(e, title)}
                          className={`p-2 rounded-xl backdrop-blur-xl transition-all ${isFavorite ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/50' : 'bg-black/20 text-white/70 border border-white/10 hover:bg-black/40 hover:text-white'}`}
                        >
                          <Star size={14} className={isFavorite ? 'fill-current' : ''} />
                        </button>
                        {isMastered && (
                          <div className="bg-indigo-500 text-white p-2 rounded-xl shadow-lg flex items-center gap-1.5">
                            <Award size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Mastered</span>
                          </div>
                        )}
                        {item.category === 'luca' && (
                          <div className="bg-indigo-500/20 border border-indigo-500/50 text-indigo-400 p-2 rounded-xl backdrop-blur-xl flex items-center gap-1.5 animate-pulse">
                            <Sparkles size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">AI Powered</span>
                          </div>
                        )}
                      </div>

                      {isRead && !isMastered && (
                        <div className="absolute top-3 right-3 z-20 bg-emerald-500 text-white p-2 rounded-xl shadow-lg">
                          <CheckCircle2 size={14} />
                        </div>
                      )}

                      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3">
                        <div className={`p-2.5 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'} backdrop-blur-md rounded-xl border border-white/10 shadow-lg`}>
                          {item.icon ? <item.icon className={isDarkMode ? 'text-white' : 'text-zinc-800'} size={18} /> : <Info className={isDarkMode ? 'text-white' : 'text-zinc-800'} size={18} />}
                        </div>
                        <h3 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'} leading-tight tracking-tight`}>{title}</h3>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <p className={`text-xs leading-relaxed line-clamp-2 mb-4 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        {item.content}
                      </p>
                      
                      <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full ${isRead ? 'bg-emerald-500' : 'bg-zinc-700'}`} />
                          <span className={`text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                            {isRead ? 'Completed' : 'Not Started'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-indigo-500 group-hover:translate-x-1 transition-transform">
                          <span className="text-[10px] font-bold uppercase tracking-widest">Explore</span>
                          <ChevronRight size={14} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
  );

              }) : (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-center space-y-6">
                  <div className={`p-8 ${isDarkMode ? 'bg-white/5' : 'bg-zinc-100'} rounded-full`}>
                    <Search size={48} className="text-zinc-500 opacity-50" />
                  </div>
                  <div>
                    <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>No concepts found</h3>
                    <p className="text-zinc-500 mt-2">We couldn't find anything matching "{searchTerm}". Try another term.</p>
                  </div>
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20"
                  >
                    Clear Search
                  </button>
                </div>
              )}
            </motion.div>
          ) : viewMode === 'flashcards' ? (
            <motion.div 
              key="flashcards"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="flex flex-col items-center gap-12 py-12"
            >
              <div className="relative w-full max-w-md h-[400px] group cursor-pointer" style={{ perspective: '2000px' }}>
                <motion.div 
                  className="w-full h-full relative transition-all duration-700"
                  style={{ transformStyle: 'preserve-3d' }}
                  animate={{ rotateY: isAudioPlaying ? 180 : 0 }} // Reusing isAudioPlaying as a flip state for now or just local state
                  onClick={(e) => {
                    const card = e.currentTarget;
                    const currentRotate = card.style.transform.includes('180deg') ? 0 : 180;
                    card.style.transform = `rotateY(${currentRotate}deg)`;
                  }}
                >
                  {/* Front */}
                  <div className={`absolute inset-0 ${isDarkMode ? 'bg-[#141414] border-white/10' : 'bg-white border-zinc-200 shadow-2xl'} border rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center backface-hidden shadow-2xl`}>
                    <div className="p-6 bg-indigo-500/10 rounded-full mb-8">
                      <Brain size={64} className="text-indigo-500" />
                    </div>
                    <h3 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'} mb-4 tracking-tight`}>{filteredItems[currentQuizIndex % filteredItems.length]?.title}</h3>
                    <div className="flex items-center gap-2 text-zinc-500">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Click to reveal</span>
                      <RotateCcw size={12} className="animate-spin-slow" />
                    </div>
                  </div>
                  {/* Back */}
                  <div 
                    className={`absolute inset-0 ${isDarkMode ? 'bg-gradient-to-br from-indigo-600 to-violet-700' : 'bg-gradient-to-br from-indigo-500 to-indigo-600'} rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center backface-hidden shadow-2xl`}
                    style={{ transform: 'rotateY(180deg)' }}
                  >
                    <div className="max-h-full overflow-y-auto no-scrollbar">
                      <p className="text-white text-xl leading-relaxed font-medium">
                        {filteredItems[currentQuizIndex % filteredItems.length]?.content}
                      </p>
                    </div>
                    <div className="mt-8 pt-8 border-t border-white/20 w-full">
                      <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Mastery Concept</p>
                    </div>
                  </div>
                </motion.div>
              </div>
              
              <div className="flex items-center gap-8 bg-white/5 p-2 rounded-3xl border border-white/10 shadow-xl">
                <button 
                  onClick={() => setCurrentQuizIndex(prev => Math.max(0, prev - 1))}
                  className={`p-5 rounded-2xl transition-all ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900'} border border-white/5 group`}
                >
                  <ChevronLeft size={28} className="group-hover:-translate-x-1 transition-transform" />
                </button>
                <div className="flex flex-col items-center px-4">
                  <span className={`text-2xl font-mono font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                    {(currentQuizIndex % filteredItems.length) + 1}
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                    of {filteredItems.length}
                  </span>
                </div>
                <button 
                  onClick={() => setCurrentQuizIndex(prev => prev + 1)}
                  className={`p-5 rounded-2xl transition-all ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900'} border border-white/5 group`}
                >
                  <ChevronRight size={28} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          ) : viewMode === 'quiz' ? (
            <motion.div 
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="max-w-2xl mx-auto py-12"
            >
              {!showQuizResult ? (
                <div className={`${isDarkMode ? 'bg-[#141414] border-white/10' : 'bg-white border-zinc-200 shadow-xl'} border rounded-3xl p-8 space-y-8`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Question {currentQuizIndex + 1}</span>
                    <Trophy size={20} className="text-amber-500" />
                  </div>
                  
                  <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                    {quizzes[activeTab]?.[currentQuizIndex]?.question || "No quiz available for this category yet."}
                  </h3>

                  <div className="grid grid-cols-1 gap-4">
                    {quizzes[activeTab]?.[currentQuizIndex]?.options?.map((option, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          if (i === quizzes[activeTab][currentQuizIndex].correctAnswer) setQuizScore(prev => prev + 1);
                          if (currentQuizIndex + 1 < (quizzes[activeTab]?.length || 0)) {
                            setCurrentQuizIndex(prev => prev + 1);
                          } else {
                            setShowQuizResult(true);
                          }
                        }}
                        className={`p-5 border rounded-2xl text-left transition-all group flex items-center justify-between ${
                          isDarkMode 
                            ? 'bg-white/5 border-white/10 hover:bg-indigo-500/10 hover:border-indigo-500/30' 
                            : 'bg-zinc-50 border-zinc-200 hover:bg-indigo-50 hover:border-indigo-500/30'
                        }`}
                      >
                        <span className={`font-medium ${isDarkMode ? 'text-zinc-300 group-hover:text-white' : 'text-zinc-700 group-hover:text-indigo-600'}`}>{option}</span>
                        <ChevronRight size={18} className={`${isDarkMode ? 'text-zinc-700' : 'text-zinc-400'} group-hover:text-indigo-400 transition-all`} />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={`${isDarkMode ? 'bg-[#141414] border-white/10' : 'bg-white border-zinc-200 shadow-xl'} border rounded-3xl p-12 text-center space-y-6`}>
                  <div className="inline-flex p-6 bg-amber-500/20 rounded-full mb-4">
                    <Award size={64} className="text-amber-500" />
                  </div>
                  <h2 className={`text-4xl font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Quiz Completed!</h2>
                  <p className={`text-lg ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    You scored <span className="text-indigo-400 font-bold">{quizScore}</span> out of <span className={`${isDarkMode ? 'text-white' : 'text-zinc-900'} font-bold`}>{quizzes[activeTab]?.length}</span>
                  </p>
                  <button 
                    onClick={() => { setCurrentQuizIndex(0); setQuizScore(0); setShowQuizResult(false); }}
                    className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold transition-all flex items-center gap-2 mx-auto"
                  >
                    <RotateCcw size={20} /> Retake Quiz
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <KnowledgeGapDashboard readItems={readItems} masteredItems={masteredItems} allItems={allItems} isDarkMode={isDarkMode} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center md:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                const currentIndex = filteredItems.findIndex(item => item.title === selectedItem.title);
                const prevIndex = (currentIndex - 1 + filteredItems.length) % filteredItems.length;
                setSelectedItem(filteredItems[prevIndex]);
              }}
              className={`absolute left-4 md:left-8 z-[110] p-3 ${isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-black/5 hover:bg-black/10'} rounded-full backdrop-blur-xl transition-all border border-white/10 group`}
            >
              <ChevronLeft size={24} className={isDarkMode ? 'text-white' : 'text-zinc-900'} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                const currentIndex = filteredItems.findIndex(item => item.title === selectedItem.title);
                const nextIndex = (currentIndex + 1) % filteredItems.length;
                setSelectedItem(filteredItems[nextIndex]);
              }}
              className={`absolute right-4 md:right-8 z-[110] p-3 ${isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-black/5 hover:bg-black/10'} rounded-full backdrop-blur-xl transition-all border border-white/10 group`}
            >
              <ChevronRight size={24} className={isDarkMode ? 'text-white' : 'text-zinc-900'} />
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`relative w-full h-full md:h-auto md:max-w-5xl ${isDarkMode ? 'bg-[#0f0f0f] border-white/10' : 'bg-white border-zinc-200'} md:border md:rounded-3xl overflow-hidden shadow-2xl flex flex-row md:max-h-[90vh] z-[105] ${
                selectedItem.category === 'luca' ? 'shadow-[0_0_50px_rgba(99,102,241,0.3)] border-indigo-500/50' : ''
              }`}
            >
              {selectedItem.category === 'luca' && (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5 pointer-events-none z-0" />
              )}
              <button 
                onClick={() => setSelectedItem(null)}
                className={`absolute top-6 right-6 z-30 p-2 ${isDarkMode ? 'bg-black/50 hover:bg-black/80' : 'bg-white/50 hover:bg-white/80'} text-white rounded-full backdrop-blur-md transition-all`}
              >
                <X size={20} className={isDarkMode ? 'text-white' : 'text-zinc-900'} />
              </button>

              <div className={`w-full md:w-3/5 flex flex-col relative z-10 min-h-[400px] md:min-h-[600px] ${isDarkMode ? 'bg-[#131722]' : 'bg-zinc-900'}`}>
                {selectedItem.mockIndicator ? (
                  <>
                    <div className="h-1/3 min-h-[200px] w-full relative border-b border-white/10 bg-[#0a0a0a] flex items-center justify-center p-6">
                      <img 
                        src={getPatternImage(selectedItem, isDarkMode)} 
                        alt={selectedItem.title} 
                        className="max-h-full max-w-full object-contain drop-shadow-2xl"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Isolated Pattern</span>
                      </div>
                    </div>
                    <div className="flex-1 w-full relative flex flex-col">
                      <div className="absolute top-4 left-4 z-10 pointer-events-none">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Live Market Context</span>
                      </div>
                      <div className="flex-1 w-full h-full">
                        <MockTradingViewChart type={selectedItem.mockIndicator} height={400} className="w-full h-full border-none rounded-none" isDarkMode={isDarkMode} />
                      </div>
                    </div>
                  </>
                ) : selectedItem.videoUrl ? (
                  <div className="flex-1 w-full relative bg-black flex items-center justify-center">
                    {selectedItem.videoUrl.includes('youtube.com') || selectedItem.videoUrl.includes('youtu.be') ? (
                      <iframe
                        src={`/assets/www.youtube.com/embed/${selectedItem.videoUrl.includes('youtu.be/') ? selectedItem.videoUrl.split('youtu.be/')[1].split('?')[0] : selectedItem.videoUrl.includes('shorts/') ? selectedItem.videoUrl.split('shorts/')[1].split('?')[0] : selectedItem.videoUrl.split('v=')[1].split('&')[0]}`}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video 
                        src={selectedItem.videoUrl} 
                        controls 
                        className="w-full h-full object-contain"
                        poster={selectedItem.image}
                      >
                        Your browser does not support the video tag.
                      </video>
                    )}
                  </div>
                ) : (
                  <div className="flex-1 w-full relative overflow-hidden">
                    {selectedItem.category === 'luca' ? (
                      <motion.img 
                        src={getPatternImage(selectedItem, isDarkMode)} 
                        alt={selectedItem.title} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        animate={isLiteMode ? {} : {
                          scale: [1, 1.1, 1],
                          rotate: [0, 1, 0, -1, 0]
                        }}
                        transition={isLiteMode ? {} : { duration: 20, repeat: Infinity, ease: "easeInOut" }}
                      />
                    ) : (
                      <img 
                        src={getPatternImage(selectedItem, isDarkMode)} 
                        alt={selectedItem.title} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className={`absolute inset-0 bg-gradient-to-t ${isDarkMode ? 'from-[#0f0f0f]' : 'from-white'} via-transparent to-transparent pointer-events-none`} />
                    {selectedItem.category === 'luca' && (
                      <motion.div 
                        className="absolute inset-0 z-0 opacity-40 pointer-events-none"
                        animate={isLiteMode ? {} : {
                          background: [
                            'radial-gradient(circle at 0% 0%, rgba(99,102,241,0.8) 0%, transparent 70%)',
                            'radial-gradient(circle at 100% 0%, rgba(168,85,247,0.8) 0%, transparent 70%)',
                            'radial-gradient(circle at 100% 100%, rgba(236,72,153,0.8) 0%, transparent 70%)',
                            'radial-gradient(circle at 0% 100%, rgba(99,102,241,0.8) 0%, transparent 70%)',
                            'radial-gradient(circle at 0% 0%, rgba(99,102,241,0.8) 0%, transparent 70%)',
                          ]
                        }}
                        transition={isLiteMode ? {} : { duration: 12, repeat: Infinity, ease: "linear" }}
                      />
                    )}
                  </div>
                )}
              </div>

              <div className={`flex-1 px-8 pt-0 pb-8 overflow-y-auto custom-scrollbar relative z-10 ${isDarkMode ? 'bg-[#0f0f0f]' : 'bg-white'}`}>
                <div className="space-y-8">
                  {/* Header Section */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-500 rounded-xl">
                        {selectedItem.icon ? <selectedItem.icon size={24} className="text-white" /> : <BookOpen size={24} className="text-white" />}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-indigo-500 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
                        {selectedItem.category}
                      </span>
                    </div>
                    
                    <h2 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'} tracking-tight`}>{selectedItem.title}</h2>
                    
                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <div className="flex items-center gap-1.5">
                        <Users size={14} className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} />
                        <span className={`text-xs ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} font-mono`}>
                          {((selectedItem.masteryCount || 0) + (masteredItems.includes(selectedItem.title) ? 1 : 0)).toLocaleString()} Traders Mastered
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => toggleMastery(selectedItem.title)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                            masteredItems.includes(selectedItem.title) 
                              ? 'bg-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                              : `${isDarkMode ? 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10' : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:bg-zinc-200'}`
                          }`}
                        >
                          <Trophy size={14} />
                          {masteredItems.includes(selectedItem.title) ? 'Mastered' : 'Master this'}
                        </button>

                        <button 
                          onClick={(e) => toggleFavorite(e, selectedItem.title)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                            favorites.includes(selectedItem.title) 
                              ? 'bg-yellow-500 border-yellow-500 text-white shadow-lg shadow-yellow-500/20' 
                              : `${isDarkMode ? 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10' : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:bg-zinc-200'}`
                          }`}
                        >
                          <Star size={14} className={favorites.includes(selectedItem.title) ? 'fill-current' : ''} />
                          {favorites.includes(selectedItem.title) ? 'Favorited' : 'Favorite'}
                        </button>

                        {selectedItem.hasAudio && (
                          <button 
                            onClick={() => handlePlayAudio(selectedItem.title, selectedItem.content)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                              isAudioPlaying 
                                ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-500/20' 
                                : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-500 hover:bg-indigo-500/20'
                            }`}
                          >
                            {isAudioPlaying ? <X size={14} /> : <Play size={14} />}
                            {isAudioPlaying ? 'Stop Guide' : 'Audio Guide'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className={`text-xs font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-widest mb-3`}>Overview</h4>
                    <p className={`${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'} leading-relaxed text-lg`}>
                      {selectedItem.content}
                    </p>
                  </div>

                  {selectedItem.howToUse && (
                    <div className={`${isDarkMode ? 'bg-indigo-500/5 border-indigo-500/10' : 'bg-indigo-50 border-indigo-100'} border rounded-2xl p-6 space-y-4`}>
                      <div className="flex items-center gap-2">
                        <Target className="text-indigo-500" size={20} />
                        <h4 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'} uppercase tracking-wider`}>How to Trade</h4>
                      </div>
                      <p className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'} leading-relaxed`}>
                        {selectedItem.howToUse}
                      </p>
                    </div>
                  )}

                  {selectedItem.details && selectedItem.details.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedItem.details.map((detail, i) => (
                        <div key={i} className={`flex items-start gap-3 p-4 rounded-xl border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-zinc-50 border-zinc-200'}`}>
                          <div className="mt-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                          </div>
                          <span className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>{detail}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interactive Diagram / Visual Guide */}
                  {!selectedItem.mockIndicator && !selectedItem.videoUrl && (
                    <div className={`${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-zinc-50 border-zinc-200'} border rounded-2xl p-6 space-y-4`}>
                      <h4 className={`text-xs font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-widest`}>Visual Concept Guide</h4>
                      <VisualGuide item={selectedItem} />
                    </div>
                  )}

                  {/* Chart Example Section */}
                  {selectedItem.chartExample && !selectedItem.mockIndicator && (
                    <div>
                      <h4 className={`text-xs font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-widest mb-3`}>Live Chart Example</h4>
                      <div className={`relative group rounded-2xl overflow-hidden border ${isDarkMode ? 'border-white/10' : 'border-zinc-200'}`}>
                        <img 
                          src={selectedItem.chartExample} 
                          alt="Chart Example" 
                          className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-700"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                          <p className="text-[10px] text-white/70 font-mono italic">Annotated institutional footprint example</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Position Size Calculator */}
                  {selectedItem.hasCalculator && (
                    <PositionSizeCalculator />
                  )}

                  {/* Strategy Checklist */}
                  {selectedItem.checklist && (
                    <div className={`${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-zinc-50 border-zinc-200'} border rounded-2xl p-6 space-y-4`}>
                      <div className="flex items-center gap-2">
                        <CheckSquare className="text-indigo-500" size={20} />
                        <h4 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'} uppercase tracking-wider`}>Pre-Flight Checklist</h4>
                      </div>
                      <div className="space-y-3">
                        {selectedItem.checklist.map((check, i) => (
                          <button 
                            key={i}
                            onClick={() => toggleChecklistItem(selectedItem.title, check)}
                            className={`w-full flex items-center gap-3 p-3 ${isDarkMode ? 'bg-black/40 border-white/5 hover:border-indigo-500/30' : 'bg-white border-zinc-200 hover:border-indigo-500/30'} rounded-xl border transition-all group`}
                          >
                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                              (checklistProgress[selectedItem.title] || []).includes(check)
                                ? 'bg-indigo-500 border-indigo-500'
                                : `${isDarkMode ? 'border-white/20 group-hover:border-indigo-500/50' : 'border-zinc-300 group-hover:border-indigo-500/50'}`
                            }`}>
                              {(checklistProgress[selectedItem.title] || []).includes(check) && <CheckCircle2 size={12} className="text-white" />}
                            </div>
                            <span className={`text-sm transition-all ${
                              (checklistProgress[selectedItem.title] || []).includes(check)
                                ? 'text-zinc-500 line-through'
                                : `${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`
                            }`}>{check}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Audio Visualizer (Only visible when playing) */}
                  <AnimatePresence>
                    {isAudioPlaying && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className={`overflow-hidden border rounded-2xl p-4 ${isDarkMode ? 'bg-rose-500/5 border-rose-500/20' : 'bg-rose-50 border-rose-100'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-end gap-1 h-6">
                            {[...Array(8)].map((_, i) => (
                              <motion.div
                                key={i}
                                animate={{ height: [8, 24, 8] }}
                                transition={{ repeat: Infinity, duration: 0.5 + Math.random(), delay: i * 0.1 }}
                                className="w-1 bg-rose-500 rounded-full"
                              />
                            ))}
                          </div>
                          <div className="flex-1">
                            <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-rose-400' : 'text-rose-600'}`}>Luca Audio Guide Active</p>
                            <p className={`text-[9px] ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Explaining market dynamics for {selectedItem.title}...</p>
                          </div>
                          <button 
                            onClick={() => setIsAudioPlaying(false)}
                            className="p-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Notes Section */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <StickyNote size={14} className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} />
                      <h4 className={`text-xs font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-widest`}>Personal Notes</h4>
                    </div>
                    <textarea 
                      value={userNotes[selectedItem.title] || ''}
                      onChange={(e) => handleNoteChange(selectedItem.title, e.target.value)}
                      placeholder="Jot down your observations or strategy ideas here..."
                      className={`w-full ${isDarkMode ? 'bg-white/5 border-white/10 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-700'} rounded-2xl p-4 text-sm focus:outline-none focus:border-indigo-500/50 min-h-[100px] transition-all`}
                    />
                  </div>

                  {selectedItem.caseStudy && (
                    <div className={`${isDarkMode ? 'bg-amber-500/5 border-amber-500/10' : 'bg-amber-50 border-amber-100'} border rounded-2xl p-6 space-y-4`}>
                      <div className="flex items-center gap-2">
                        <Trophy className="text-amber-500" size={20} />
                        <h4 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'} uppercase tracking-wider`}>Institutional Case Study</h4>
                      </div>
                      <div className="space-y-3">
                        <h5 className={`text-sm font-bold ${isDarkMode ? 'text-amber-200' : 'text-amber-700'}`}>{selectedItem.caseStudy.title}</h5>
                        <p className={`text-xs ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'} leading-relaxed`}>{selectedItem.caseStudy.description}</p>
                        <div className={`p-3 ${isDarkMode ? 'bg-black/40 border-white/5' : 'bg-white border-zinc-200'} rounded-xl border`}>
                          <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Result</p>
                          <p className={`text-xs ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>{selectedItem.caseStudy.result}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedItem.howToUse && (
                    <div>
                      <h4 className={`text-xs font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-widest mb-3`}>How to Use</h4>
                      <div className={`${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-zinc-50 border-zinc-100'} p-5 rounded-2xl`}>
                        <p className={`${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'} leading-relaxed`}>
                          {selectedItem.howToUse}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedItem.details && (
                    <div>
                      <h4 className={`text-xs font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-widest mb-3`}>Key Takeaways</h4>
                      <div className="grid grid-cols-1 gap-3">
                        {selectedItem.details.map((detail: string, i: number) => (
                          <div key={i} className={`flex items-start gap-3 p-3 ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-zinc-50 border-zinc-200'} rounded-xl border`}>
                            <CheckCircle2 size={18} className="text-emerald-500 mt-0.5 shrink-0" />
                            <span className={`text-sm ${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>{detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className={`pt-8 border-t ${isDarkMode ? 'border-white/5' : 'border-zinc-200'} flex items-center justify-between`}>
                    <button 
                      onClick={() => toggleRead(selectedItem.title)}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                        readItems.includes(selectedItem.title)
                          ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                          : `${isDarkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-zinc-800'}`
                      }`}
                    >
                      {readItems.includes(selectedItem.title) ? (
                        <>
                          <CheckCircle2 size={18} />
                          Completed
                        </>
                      ) : (
                        'Mark as Completed'
                      )}
                    </button>

                    <button className={`flex items-center gap-2 ${isDarkMode ? 'text-zinc-500 hover:text-white' : 'text-zinc-400 hover:text-zinc-600'} transition-colors text-sm font-bold`}>
                      External Resources <ExternalLink size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  </div>
  );
});
