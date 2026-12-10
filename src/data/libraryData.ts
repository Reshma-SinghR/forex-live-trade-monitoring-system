import { BookOpen, TrendingUp, Activity, Target, PlayCircle, Globe, ArrowRightLeft, Hash, Zap, ArrowDownUp, Clock, ShieldCheck, BrainCircuit, Landmark, Scale, FileText, ShieldAlert, Coins, Eye, Network, Compass, BarChart3, LineChart, Calculator, Layers, Building2, TrendingDown, Database, Server, Briefcase } from 'lucide-react';

export const investopediaGlossary = [
  {
    title: "Market Capitalization",
    content: "The total dollar market value of a company's outstanding shares of stock. It is calculated by multiplying the total number of a company's outstanding shares by the current market price of one share.",
    icon: Building2,
    image: "/assets/images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&q=80&w=800",
    category: 'glossary'
  },
  {
    title: "Liquidity",
    content: "The efficiency or ease with which an asset or security can be converted into ready cash without affecting its market price. The most liquid asset of all is cash itself.",
    icon: Coins,
    image: "/assets/images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800",
    category: 'glossary'
  },
  {
    title: "Short Selling",
    content: "An investment or trading strategy that speculates on the decline in a stock or other security's price. It is an advanced strategy that should only be undertaken by experienced traders.",
    icon: TrendingDown,
    image: "/assets/images.unsplash.com/photo-1591696206503-298a367265f4?auto=format&fit=crop&q=80&w=800",
    category: 'glossary'
  }
];

export const babyPipsModules = [
  {
    title: "Forex School: Lesson 1",
    content: "Welcome to the school! In this lesson, we cover the basics of what Forex is and why it's the biggest market in the world. Get ready to learn!",
    icon: BookOpen,
    image: "/assets/images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800",
    category: 'babypips'
  },
  {
    title: "Forex School: Lesson 2",
    content: "Now that you know what Forex is, let's look at how to actually trade it. We'll cover currency pairs, pips, and how to read a quote.",
    icon: BookOpen,
    image: "/assets/images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800",
    category: 'babypips'
  },
  {
    title: "Trading Psychology: The Mindset",
    content: "Trading isn't just about charts; it's about your brain. Learn how to manage your emotions, stay disciplined, and avoid the common traps that blow up accounts.",
    icon: BrainCircuit,
    image: "/assets/images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800",
    category: 'babypips'
  }
];

export const forexBasics = [
  {
    title: "What is Forex?",
    content: "Forex (Foreign Exchange) is the global marketplace for buying and selling currencies. It's the largest financial market in the world, with over $6 trillion traded daily.",
    icon: Globe,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Currency Pairs",
    content: "Currencies are traded in pairs (e.g., EUR/USD). Majors contain USD, Minors don't contain USD but have major currencies, and Exotics pair a major with an emerging economy currency.",
    icon: ArrowRightLeft,
    image: "/assets/images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Pips & Lots",
    content: "A 'pip' is the smallest price move (usually the 4th decimal). A 'lot' is the unit size (Standard = 100k, Mini = 10k, Micro = 1k).",
    icon: Hash,
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Leverage & Margin",
    content: "Leverage allows you to control a large position with a small amount of money (Margin). While it magnifies profits, it equally magnifies losses.",
    icon: Zap,
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Bid/Ask Spread",
    content: "The Bid is the price you sell at, the Ask is the price you buy at. The difference between them is the Spread, which is the broker's fee.",
    icon: ArrowDownUp,
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "mkt sesss",
    content: "The market is open 24/5, divided into four major sessions: Sydney, Tokyo, London, and New York. volati peaks when sessions overlap (e.g., London/NY).",
    icon: Clock,
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Types of Orders",
    content: "Market orders execute immediately at the current price. Limit orders execute at a specific price or better. Stop orders trigger when a specific price is reached.",
    icon: Target,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Risk Management",
    content: "The practice of protecting your trading capital. Key concepts include the 1% rule (never risk more than 1% per trade) and maintaining a positive Risk:Reward ratio.",
    icon: ShieldCheck,
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800"
  }
];

export const indicators = [
  {
    name: "Moving Average (SMA & EMA)",
    description: "Smooths out price data to identify the trend direction. EMA reacts faster to recent price changes than SMA.",
    howToUse: "Buy when price crosses above the MA, sell when it crosses below. Often used in pairs (e.g., 50 & 200 MA) for crossover signals (Golden Cross/Death Cross).",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Relative Strength Index (RSI)",
    description: "A momentum oscillator measuring the speed and change of price movements, oscillating between 0 and 100.",
    howToUse: "RSI > 70 indicates overbought (potential sell/reversal), RSI < 30 indicates oversold (potential buy). Look for divergences between RSI and price.",
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "MACD",
    description: "Moving Average Convergence Divergence shows the relationship between two moving averages of a security's price.",
    howToUse: "Traders look for the MACD line crossing above the signal line (bullish) or below (bearish). Histogram shows momentum strength.",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Bollinger Bands",
    description: "Consists of a simple moving average and two standard deviation bands that measure market volati.",
    howToUse: "Prices touching the upper band may indicate overbought conditions. A 'squeeze' (bands contracting) indicates low volati and a potential explosive breakout.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Fibonacci Retracement",
    description: "Horizontal lines indicating where support and resistance are likely to occur, based on Fibonacci numbers.",
    howToUse: "Draw from swing low to swing high. Look for price to retrace to key levels (38.2%, 50%, 61.8%) before continuing the original trend.",
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Average True Range (ATR)",
    description: "A technical analysis indicator that measures market volati by decomposing the entire range of an asset price for that period.",
    howToUse: "Used to set stop-loss orders. A higher ATR means higher volati, requiring wider stop losses to avoid being prematurely stopped out.",
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Stochastic Oscillator",
    description: "A momentum indicator comparing a particular closing price of a security to a range of its prices over a certain period of time.",
    howToUse: "Similar to RSI, readings above 80 are considered overbought, and readings below 20 are considered oversold. Look for %K crossing %D.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Ichimoku Cloud",
    description: "A comprehensive indicator that defines support and resistance, identifies trend direction, gauges momentum, and provides trading signals.",
    howToUse: "Price above the cloud indicates an uptrend, below indicates a downtrend. The cloud itself acts as dynamic support/resistance.",
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Volume Profile",
    description: "An advanced charting study that displays trading activity over a specified time period at specified price levels.",
    howToUse: "Identify the Point of Control (POC) where the most volume was traded. High Volume Nodes (HVN) act as magnets and support/resistance.",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "VWAP",
    description: "Volume Weighted Average Price is the ratio of the value traded to total volume traded over a particular time horizon.",
    howToUse: "Often used by day traders and institutions. Price above VWAP is considered bullish, below is bearish. Acts as a mean-reversion target.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800"
  }
];

export const strategies = [
  {
    name: "Price Action Trading",
    description: "Making trading decisions based strictly on price movement on the chart, without relying on lagging indicators.",
    howToUse: "Identify key support/resistance levels, trendlines, and candlestick patterns (pin bars, engulfing bars, inside bars) to enter trades at optimal locations.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Smart Money Concepts (SMC)",
    description: "Trading based on the presumed actions of institutional players (banks, hedge funds) by identifying liquidity and order blocks.",
    howToUse: "Look for 'Break of Structure' (BOS) or 'Change of Character' (CHOCH). Enter trades at unmitigated order blocks or fair value gaps (FVG) where institutions left footprints.",
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Breakout & Retest",
    description: "Entering a trade when the price moves outside a defined support or resistance level, waiting for a pullback to confirm.",
    howToUse: "Wait for price to break a key level with strong momentum. Instead of entering immediately, wait for price to retest the broken level (former resistance becomes support) before entering.",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Supply and Demand",
    description: "Identifying zones on the chart where massive buying or selling previously occurred, leaving unfilled orders.",
    howToUse: "Draw zones around the origin of strong impulsive moves. When price returns to these zones, look for reversal signals to enter in the direction of the original strong move.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Trend Following",
    description: "A strategy that attempts to capture gains through the analysis of an asset's momentum in a particular direction.",
    howToUse: "Identify the higher timeframe trend (e.g., Daily chart). Drop to a lower timeframe (e.g., 1H) and wait for pullbacks. Enter only in the direction of the higher timeframe trend.",
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Scalping",
    description: "A fast-paced trading style specializing in profiting off small price changes, generally after a trade is executed and becomes profitable quickly.",
    howToUse: "Use low timeframes (1m, 5m). Rely heavily on order flow, Level 2 data, or very fast indicators. Requires strict discipline and tight stop losses.",
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Swing Trading",
    description: "A trading style that attempts to capture short- to medium-term gains in a stock (or any financial instrument) over a period of a few days to several weeks.",
    howToUse: "Use Daily and 4H charts. Identify major swing points. Enter at the end of a retracement to catch the next major impulse leg.",
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Mean Reversion",
    description: "A theory that suggests that prices and historical returns eventually return to the long-run mean or average level of the entire dataset.",
    howToUse: "Use Bollinger Bands or Envelopes. When price deviates significantly from the moving average (touches outer bands), take a trade betting it will return to the mean.",
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Carry Trade",
    description: "A strategy in which a trader borrows a currency with a low interest rate to fund the purchase of a currency with a high interest rate.",
    howToUse: "Identify currency pairs with a large interest rate differential (e.g., historically AUD/JPY or NZD/JPY). Hold the position long-term to collect the daily rollover interest (swap).",
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "News Trading",
    description: "Trading based on market reactions to economic news releases, such as NFP, CPI, or central bank interest rate decisions.",
    howToUse: "Wait for the news release. Avoid the initial erratic spread widening. Trade the sustained momentum that follows the release once direction is established.",
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800"
  }
];

export const fundamentals = [
  {
    title: "Central Banks & Rates",
    content: "Central banks (like the Fed, ECB, BOE) control monetary policy. Higher interest rates generally attract foreign investment, increasing demand and the value of the currency.",
    icon: Landmark,
    image: "/assets/images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Bond Yields & Currency",
    content: "Currency pairs often track government bond yields. For example, if US 10-Year Treasury yields rise faster than Japanese yields, USD/JPY typically goes up.",
    icon: TrendingUp,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Commodity Correlations",
    content: "Certain currencies are tied to commodities. CAD is heavily influenced by Oil prices (Canada is a major exporter). AUD is influenced by Gold and Copper prices.",
    icon: Globe,
    image: "/assets/images.unsplash.com/photo-1614028674026-a65e31bfd27c?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "NFP (Non-Farm Payrolls)",
    content: "A key economic indicator for the US released monthly. It represents the total number of paid workers in the US minus farm employees, government, and non-profits. High volati event.",
    icon: Activity,
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Inflation (CPI & PPI)",
    content: "Consumer Price Index and Producer Price Index measure inflation. High inflation often forces central banks to raise interest rates, which can strengthen the currency.",
    icon: BarChart3,
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Market Sentiment",
    content: "Risk-On: Investors buy high-yield, riskier assets (AUD, NZD, Stocks). Risk-Off: Investors flee to safe-haven assets (USD, JPY, CHF, Gold) during times of uncertainty.",
    icon: Scale,
    image: "/assets/images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&q=80&w=800"
  }
];

export const psychology = [
  {
    title: "Position Sizing Math",
    content: "Never guess your lot size. Formula: (Account Balance * Risk %) / Stop Loss in Pips = Lot Size. This ensures you always lose exactly 1% (or your chosen risk) regardless of the stop loss width.",
    icon: Calculator,
    image: "/assets/images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Expected Value (EV)",
    content: "A professional trader's edge. EV = (Win Rate * Average Win) - (Loss Rate * Average Loss). If your EV is positive, you will make money over a large sample size of trades.",
    icon: LineChart,
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "FOMO & Revenge Trading",
    content: "Fear Of Missing Out leads to entering late or chasing trades. Revenge trading is trying to win back losses immediately, usually resulting in blown accounts. Discipline is key.",
    icon: ShieldAlert,
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "The Trading Plan & Journaling",
    content: "A strict set of rules defining your entry, exit, and risk. You must journal every trade (screenshots, emotions, outcome) to review your perf and optimize your edge.",
    icon: FileText,
    image: "/assets/images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=800"
  }
];

export const advanced = [
  {
    title: "Market Structure (BOS & CHoCH)",
    content: "The foundation of price action. Break of Structure (BOS) confirms trend continuation. Change of Character (CHoCH) signals a potential trend reversal. Always trade with the higher timeframe structure.",
    icon: Network,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Order Blocks (OB)",
    content: "The last opposing candle before a strong impulsive move that breaks structure. Institutions leave pending orders here. When price returns to the OB, it often triggers a strong reaction.",
    icon: Layers,
    image: "/assets/images.unsplash.com/photo-1642543492481-44e81e39148c?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Fair Value Gaps (FVG)",
    content: "An imbalance in price action created by a large impulsive candle where buyers or sellers completely dominated. The market naturally gravitates back to these gaps to 'fill' the imbalance.",
    icon: ArrowDownUp,
    image: "/assets/images.unsplash.com/photo-1614028674026-a65e31bfd27c?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Liquidity Pools & Sweeps",
    content: "Areas where retail traders place their stop losses (above double tops, below double bottoms). Smart money 'sweeps' these areas to grab liquidity before reversing the market.",
    icon: Eye,
    image: "/assets/images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Order Flow & DOM",
    content: "Depth of Market (DOM) shows the limit orders resting at various price levels. Order flow trading involves reading the tape to see where aggressive buyers and sellers are stepping in.",
    icon: Activity,
    image: "/assets/images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Wyckoff Theory",
    content: "A methodology analyzing market cycles: Accumulation (smart money buying), Markup, Distribution (smart money selling), and Markdown. Helps identify institutional footprints.",
    icon: Compass,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800"
  }
];

export const sessions = [
  {
    title: "Asian Range & Consolidation",
    content: "The Tokyo/Sydney session is typically characterized by lower volati and consolidation. Smart money often uses this time to build positions, creating the 'Asian Range'.",
    icon: Clock,
    image: "/assets/images.unsplash.com/photo-1508873535684-277a3cbcc4e8?auto=format&fit=crop&q=80&w=800",
    howToUse: "Many breakout strategies focus on the Asian Range. A common setup is waiting for London to sweep the Asian High or Low before reversing."
  },
  {
    title: "London Open (The Judas Swing)",
    content: "London is the most volatile session. The 'Judas Swing' is a false move at the London open designed to trap early breakout traders before reversing into the true daily direction.",
    icon: Activity,
    image: "/assets/images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    howToUse: "Look for price to aggressively break the Asian Range, hit a higher timeframe order block or liquidity pool, and then aggressively reject."
  },
  {
    title: "New York Session & Overlap",
    content: "The NY session brings massive volume, especially during the first 4 hours when it overlaps with London. This is where major trend continuations or deep pullbacks occur.",
    icon: Globe,
    image: "/assets/images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&q=80&w=800",
    howToUse: "The NY open often provides a secondary entry opportunity if you missed the London move. Be wary of 10:00 AM EST news releases."
  }
];

export const propFirms = [
  {
    title: "Understanding Prop Firms",
    content: "Proprietary trading firms provide capital to traders who pass an evaluation. You pay a fee, follow strict risk rules, and keep a percentage (usually 80-90%) of the profits.",
    icon: Building2,
    image: "/assets/images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800",
    howToUse: "The key to passing isn't making massive returns; it's strict risk management. Most traders fail because they risk too much and hit the daily drawdown limit."
  },
  {
    title: "Trailing vs. Static Drawdown",
    content: "A static drawdown is fixed at your starting balance. A trailing drawdown follows your highest account balance. Trailing drawdowns are much harder to manage.",
    icon: TrendingDown,
    image: "/assets/images.unsplash.com/photo-1614028674026-a65e31bfd27c?auto=format&fit=crop&q=80&w=800",
    howToUse: "If you have a $100k account with a $5k trailing drawdown, and you make $4k, your new drawdown limit is $99k. You must secure profits to avoid hitting it."
  }
];

export const business = [
  {
    title: "Demonstrate & Data Collection",
    content: "You don't have an edge until you've proven it over 100+ trades. Use replay tools to test your strategy, record the data (win rate, R:R), and optimize.",
    icon: Database,
    image: "/assets/images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800",
    howToUse: "Track metrics like Maximum Adverse Excursion (MAE) to see how far trades go against you before winning. This helps optimize your stop loss placement."
  },
  {
    title: "Broker Mechanics (A-Book vs B-Book)",
    content: "A-Book brokers route your trades to the real market. B-Book brokers take the other side of your trade (they win when you lose). Know who you are trading with.",
    icon: Server,
    image: "/assets/images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=800",
    howToUse: "B-Book brokers may manipulate spreads or slip your orders during news events to trigger your stop loss. Regulated ECN brokers are generally preferred."
  },
  {
    title: "Trading as a Business (Taxes & LLC)",
    content: "Professional traders treat trading like a business. Depending on your country, setting up an LLC or corporate structure can provide significant tax advantages.",
    icon: Briefcase,
    image: "/assets/images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800",
    howToUse: "Consult a tax professional. In some jurisdictions, trading through a corporate entity allows you to deduct expenses like software, data feeds, and home office costs."
  }
];
