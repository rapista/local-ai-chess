export type GameTheme = 'nes' | 'gameboy' | 'amber' | 'cyberpunk' | 'terminal' | 'wood';

export interface GameSettings {
  apiEndpoint: string;
  modelName: string;
  temperature: number;
  systemPrompt: string;
  delayMs: number;
  engineFallback: boolean;
  soundEnabled: boolean;
  theme: GameTheme;
}

export interface MoveRecord {
  san: string;
  from: string;
  to: string;
  piece: string;
  color: 'w' | 'b';
  fenAfter: string;
  timestamp: string;
}

export interface GameStats {
  wins: number;
  losses: number;
  draws: number;
}

export interface ChatMessage {
  id: string;
  sender: 'player' | 'gemma' | 'system';
  text: string;
  thought?: string;
  timestamp: string;
}
