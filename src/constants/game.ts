export const PLAYER_COLORS = ["#00A8CD", "#CD00C5", "#B0CD00", "#CD0000"];
export const PLAYER_NAMES = ["Blue", "Pink", "Green", "Red"];

export const DEFAULT_BOARD_SIZE = {
  rows: 6,
  cols: 9,
} as const;

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;

export const GAME_CONFIG = {
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  defaultBoardSize: DEFAULT_BOARD_SIZE,
  playerColors: PLAYER_COLORS,
  playerNames: PLAYER_NAMES,
} as const;
