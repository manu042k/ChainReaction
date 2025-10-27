import { GameState } from "../components/game/ChainReactionEngine";

export interface GameConfig {
  rows: number;
  cols: number;
  numPlayers: number;
}

export interface PlayerInfo {
  id: number;
  color: string;
  name: string;
}

export interface GameHistory {
  gameState: GameState;
}

export interface SquareValue {
  player: number;
  color: string;
  state: number;
}

export interface GameControls {
  canUndo: boolean;
  onUndo: () => void;
  onRestart: () => void;
  onAddPlayer: () => void;
  onRemovePlayer: () => void;
  canAddPlayer: boolean;
  canRemovePlayer: boolean;
}

export interface GameStatus {
  isGameOver: boolean;
  winner: number | null;
  currentPlayer: number;
  players: PlayerInfo[];
}
