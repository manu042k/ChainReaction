/**
 * Chain Reaction Game Engine
 * Implements the exact specification provided
 */

export interface SoundCallback {
  playExplosion: () => void;
  playChainReaction: () => void;
  playWin: () => void;
}

export interface Cell {
  orbs: number;
  owner: number | null;
}

export interface GameState {
  board: Cell[][];
  players: number[];
  currentPlayerIndex: number;
  winner: number | null;
  gameOver: boolean;
  rows: number;
  cols: number;
  moveCount: number;
  originalPlayerCount: number;
}

export class ChainReactionEngine {
  private gameState: GameState;
  private soundCallback?: SoundCallback;

  constructor(rows: number = 9, cols: number = 6, numPlayers: number = 2) {
    this.gameState = this.createBoard(rows, cols, numPlayers);
  }

  /**
   * Set sound callback for playing explosion sounds
   */
  setSoundCallback(callback: SoundCallback): void {
    this.soundCallback = callback;
  }

  /**
   * Creates a new game board with empty cells
   */
  createBoard(rows: number, cols: number, numPlayers: number): GameState {
    const board: Cell[][] = [];
    for (let i = 0; i < rows; i++) {
      board[i] = [];
      for (let j = 0; j < cols; j++) {
        board[i][j] = { orbs: 0, owner: null };
      }
    }

    return {
      board,
      players: Array.from({ length: numPlayers }, (_, i) => i),
      currentPlayerIndex: 0,
      winner: null,
      gameOver: false,
      rows,
      cols,
      moveCount: 0,
      originalPlayerCount: numPlayers,
    };
  }

  /**
   * Returns the critical mass for a cell based on its position
   * Corners: 2, Edges: 3, Inner: 4
   */
  getCriticalMass(i: number, j: number): number {
    const { rows, cols } = this.gameState;
    const isCorner =
      (i === 0 && j === 0) ||
      (i === 0 && j === cols - 1) ||
      (i === rows - 1 && j === 0) ||
      (i === rows - 1 && j === cols - 1);
    const isEdge = i === 0 || i === rows - 1 || j === 0 || j === cols - 1;

    if (isCorner) return 2;
    if (isEdge) return 3;
    return 4;
  }

  /**
   * Returns valid neighboring cell coordinates
   */
  getNeighbors(i: number, j: number): Array<[number, number]> {
    const { rows, cols } = this.gameState;
    const neighbors: Array<[number, number]> = [];

    const directions = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1], // up, down, left, right
    ];

    for (const [di, dj] of directions) {
      const ni = i + di;
      const nj = j + dj;
      if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) {
        neighbors.push([ni, nj]);
      }
    }

    return neighbors;
  }

  /**
   * Validates and applies a move, triggering explosions and chain reactions
   */
  applyMove(i: number, j: number, playerId: number): boolean {
    if (this.gameState.gameOver) {
      return false;
    }

    const { board, currentPlayerIndex, players } = this.gameState;
    const currentPlayer = players[currentPlayerIndex];

    // Validate move
    if (playerId !== currentPlayer) {
      return false;
    }
    if (
      i < 0 ||
      i >= this.gameState.rows ||
      j < 0 ||
      j >= this.gameState.cols
    ) {
      return false;
    }

    const cell = board[i][j];

    // Can only place on empty cells or cells owned by the current player
    if (cell.owner !== null && cell.owner !== playerId) {
      return false;
    }

    // Place the orb
    cell.orbs += 1;
    cell.owner = playerId;

    // Increment move count
    this.gameState.moveCount++;

    // Check for explosion
    const criticalMass = this.getCriticalMass(i, j);
    if (cell.orbs >= criticalMass) {
      this.explode(i, j, playerId);
    }

    // Move to next player (skip players who can't move)
    // Eliminate players who have no cells left
    this.eliminatePlayers();

    this.moveToNextPlayer();

    // Check for winner
    this.checkWinner();

    return true;
  }

  /**
   * Eliminates players who have no cells left on the board
   */
  private eliminatePlayers(): void {
    const { board, players } = this.gameState;
    const playersWithCells = new Set<number>();

    // Count which players have cells
    for (let i = 0; i < this.gameState.rows; i++) {
      for (let j = 0; j < this.gameState.cols; j++) {
        const cell = board[i][j];
        if (cell.owner !== null) {
          playersWithCells.add(cell.owner);
        }
      }
    }

    // Only eliminate players if we have more than 2 players and all players have had a chance to play
    // This prevents elimination until all players have made at least one move
    if (
      players.length > 2 &&
      this.gameState.moveCount >= this.gameState.originalPlayerCount
    ) {
      // Remove players who have no cells
      const activePlayers = players.filter((playerId) =>
        playersWithCells.has(playerId)
      );

      // If we eliminated players, update the players array and adjust current player index
      if (
        activePlayers.length !== players.length &&
        activePlayers.length >= 2
      ) {
        this.gameState.players = activePlayers;

        // Adjust current player index if the current player was eliminated
        if (!activePlayers.includes(this.getCurrentPlayer())) {
          this.gameState.currentPlayerIndex = 0;
        } else {
          // Find the new index of the current player
          this.gameState.currentPlayerIndex = activePlayers.indexOf(
            this.getCurrentPlayer()
          );
        }
      }
    }
  }

  /**
   * Moves to the next player, skipping players who can't make moves
   */
  private moveToNextPlayer(): void {
    const { players } = this.gameState;
    let attempts = 0;
    const maxAttempts = players.length;

    do {
      this.gameState.currentPlayerIndex =
        (this.gameState.currentPlayerIndex + 1) % players.length;
      attempts++;
    } while (
      attempts < maxAttempts &&
      !this.canPlayerMakeMove(this.getCurrentPlayer())
    );

    // If no player can move, the game should end
    if (attempts >= maxAttempts) {
      this.gameState.gameOver = true;
    }
  }

  /**
   * Checks if the current player can make any valid move
   */
  private canPlayerMakeMove(playerId: number): boolean {
    // First check if the player is still active
    if (!this.gameState.players.includes(playerId)) {
      return false;
    }

    const { board } = this.gameState;

    // Check if player can place on any empty cell or their own cells
    for (let i = 0; i < this.gameState.rows; i++) {
      for (let j = 0; j < this.gameState.cols; j++) {
        const cell = board[i][j];
        if (cell.owner === null || cell.owner === playerId) {
          return true; // Can place on empty cell or own cell
        }
      }
    }

    return false; // No valid moves available
  }

  /**
   * Handles cell explosion and recursive chain reactions
   */
  private explode(i: number, j: number, playerId: number): void {
    const { board } = this.gameState;
    const cell = board[i][j];
    const criticalMass = this.getCriticalMass(i, j);

    // Play explosion sound
    if (this.soundCallback) {
      this.soundCallback.playExplosion();
    }

    // Remove critical mass orbs from the exploding cell
    cell.orbs -= criticalMass;

    // If no orbs left, cell becomes empty
    if (cell.orbs === 0) {
      cell.owner = null;
    }

    // Distribute one orb to each neighbor
    const neighbors = this.getNeighbors(i, j);
    let hasChainReaction = false;

    for (const [ni, nj] of neighbors) {
      const neighborCell = board[ni][nj];
      neighborCell.orbs += 1;
      neighborCell.owner = playerId;

      // Check if this neighbor now explodes
      const neighborCriticalMass = this.getCriticalMass(ni, nj);
      if (neighborCell.orbs >= neighborCriticalMass) {
        hasChainReaction = true;
        this.explode(ni, nj, playerId);
      }
    }

    // Play chain reaction sound if multiple explosions occurred
    if (hasChainReaction && this.soundCallback) {
      this.soundCallback.playChainReaction();
    }
  }

  /**
   * Checks if there's a winner (only one player with cells remaining or can make moves)
   */
  private checkWinner(): void {
    const { board, players } = this.gameState;
    const playersWithCells = new Set<number>();
    const playersWhoCanMove = new Set<number>();

    // Count which players have cells and can make moves
    for (let i = 0; i < this.gameState.rows; i++) {
      for (let j = 0; j < this.gameState.cols; j++) {
        const cell = board[i][j];
        if (cell.owner !== null) {
          playersWithCells.add(cell.owner);
        }
      }
    }

    // Check which players can make moves (only active players)
    for (const playerId of players) {
      if (this.canPlayerMakeMove(playerId)) {
        playersWhoCanMove.add(playerId);
      }
    }

    // Check for winner conditions
    // If only one active player remains, they win
    if (players.length === 1) {
      this.gameState.winner = players[0];
      this.gameState.gameOver = true;
      // Play win sound
      if (this.soundCallback) {
        this.soundCallback.playWin();
      }
    }
    // Only check other win conditions if all original players have had a chance to play
    // This prevents the game from ending immediately after the first move
    else if (this.gameState.moveCount >= this.gameState.originalPlayerCount) {
      // If only one player has cells, they win
      if (playersWithCells.size === 1) {
        this.gameState.winner = Array.from(playersWithCells)[0];
        this.gameState.gameOver = true;
        // Play win sound
        if (this.soundCallback) {
          this.soundCallback.playWin();
        }
      }
      // If only one player can make moves, they win
      else if (playersWhoCanMove.size === 1) {
        this.gameState.winner = Array.from(playersWhoCanMove)[0];
        this.gameState.gameOver = true;
        // Play win sound
        if (this.soundCallback) {
          this.soundCallback.playWin();
        }
      }
      // If no players can move, it's a draw
      else if (playersWhoCanMove.size === 0) {
        this.gameState.gameOver = true;
      }
    } else {
    }
  }

  /**
   * Gets the current game state
   */
  getGameState(): GameState {
    return { ...this.gameState };
  }

  /**
   * Gets the current player
   */
  getCurrentPlayer(): number {
    return this.gameState.players[this.gameState.currentPlayerIndex];
  }

  /**
   * Checks if a move is valid
   */
  isValidMove(i: number, j: number, playerId: number): boolean {
    if (this.gameState.gameOver) return false;

    const { board, currentPlayerIndex, players } = this.gameState;
    const currentPlayer = players[currentPlayerIndex];

    if (playerId !== currentPlayer) return false;
    if (i < 0 || i >= this.gameState.rows || j < 0 || j >= this.gameState.cols)
      return false;

    const cell = board[i][j];
    return cell.owner === null || cell.owner === playerId;
  }

  /**
   * Resets the game
   */
  resetGame(): void {
    const { rows, cols, players } = this.gameState;
    this.gameState = this.createBoard(rows, cols, players.length);
  }

  /**
   * Sets the game state (for undo functionality)
   */
  setGameState(newState: GameState): void {
    this.gameState = { ...newState };
  }

  /**
   * Adds a player to the game
   */
  addPlayer(): boolean {
    if (this.gameState.players.length >= 4) return false;

    const newPlayerId = this.gameState.players.length;
    this.gameState.players.push(newPlayerId);
    return true;
  }

  /**
   * Removes a player from the game
   */
  removePlayer(): boolean {
    if (this.gameState.players.length <= 2) return false;

    this.gameState.players.pop();

    // If current player index is out of bounds, reset to 0
    if (this.gameState.currentPlayerIndex >= this.gameState.players.length) {
      this.gameState.currentPlayerIndex = 0;
    }

    return true;
  }
}
