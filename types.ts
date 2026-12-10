
export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  chartType?: string;
}

export interface QuizLevel {
  level: number;
  title: string;
  questions: QuizQuestion[];
}

export interface UserQuizProgress {
  currentLevel: number;
  completedLevels: number[];
  scores: Record<number, number>; // level -> score
}

export interface CourseModule {
  title: string;
  content: string;
  quiz?: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  icon: string;
  modules: CourseModule[];
}

export type TradeType = 'Long' | 'Short';
export type TradeStatus = 'Open' | 'Closed' | 'Pending';

export interface Trade {
  id: string;
  pair: string;
  type: TradeType;
  entryPrice: number;
  exitPrice?: number;
  size: number; // Lots
  
  // Risk Management
  stopLoss?: number;
  takeProfit?: number;

  // Institutional Additions
  commission?: number;
  swap?: number;
  highestPrice?: number; // For MFE (Max Favorable Excursion)
  lowestPrice?: number;  // For MAE (Max Adverse Excursion)
  
  pnl?: number; // Gross PnL usually, we calculate Net in UI
  status: TradeStatus;
  notes: string;
  timestamp: number;
  closedTimestamp?: number;

  // AI Analysis Data
  confluenceScore?: number;
  reasoning?: string;
  timeframe?: string;

  // Journal Specifics
  entryReason?: string; // "Why did you take that?"
  exitReason?: string;  // "Why did you lose/win?"
  followedLuca?: boolean; // Did they follow the system?
  images?: string[]; // Base64 strings of chart screenshots
  tags?: string[]; // e.g., "SMC", "Breakout", "Mistake"
  mood?: 'Zen' | 'Confident' | 'Anxious' | 'Greedy' | 'Tilt'; 
}

export interface AppSettings {
  themeMode: 'Midnight' | 'DeepOcean' | 'Obsidian';
  primaryColor: string; // Tailwinc Color Key (indigo, blue, violet, etc)
  successColor: string;
  dangerColor: string;
  borderRadius: number; // 0 (square) to 2 (fully round)
  glassDensity: number; // 0 to 1
  showAmbientMesh: boolean;
  hapticFeedback: boolean;
}

export type View = 'Dashboard' | 'HighConfluence' | 'LiveMarket' | 'Journal' | 'Library' | 'ACM' | 'Adam' | 'SignalGenerator' | 'PropFirm' | 'News';

export type ConfluenceCategory = 
  | 'Technical Analysis' 
  | 'Fundamental Analysis' 
  | 'Major Indicators' 
  | 'Chart Patterns' 
  | 'Candlestick Patterns' 
  | 'SMC Concepts'
  | 'Volume & Time'
  | 'Retail Sentiment & Traps';

export interface ConfluenceItem {
  id: string;
  label: string;
  checked: boolean;
  category: ConfluenceCategory;
}

export interface AnalysisResult {
  recommendation: 'STRONG BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG SELL';
  entryZone: string;
  stopLoss: string;
  takeProfit: string;
  reasoning: string;
  confidenceScore: number;
}

export interface TradeSetup {
  pair: string;
  direction: 'Bullish' | 'Bearish' | 'Neutral';
  entry: string;
  stopLoss: string;
  takeProfit: string;
  confluenceScore: number;
  reasoning: string;
  timeframe: string;
  comparativeAdvantage?: string;
}

export interface NewsEvent {
  title: string;
  impact: 'High' | 'Medium' | 'Low';
  date: string;
  time: string;
  currency: string;
  forecast?: string;
  previous?: string;
  actual?: string;
  better?: boolean | null;
}

