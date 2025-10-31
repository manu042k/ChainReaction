import { GameState } from "../components/game/ChainReactionEngine";
import { BotConfig } from "../types/online";

export class BotPlayer {
  private roomCode: string;
  private playerIndex: number;
  private config: BotConfig;
  private isPlaying: boolean = false;
  private gameState: GameState | null = null;
  private moveInterval: NodeJS.Timeout | null = null;

  constructor(
    roomCode: string,
    playerIndex: number,
    difficulty: "easy" | "medium" | "hard" = "medium"
  ) {
    this.roomCode = roomCode;
    this.playerIndex = playerIndex;
    this.config = {
      name: `Bot ${playerIndex + 1}`,
      difficulty,
      moveDelay: this.getMoveDelay(difficulty),
    };
  }

  private getMoveDelay(difficulty: "easy" | "medium" | "hard"): number {
    switch (difficulty) {
      case "easy":
        return 2000; // 2 seconds
      case "medium":
        return 1500; // 1.5 seconds
      case "hard":
        return 1000; // 1 second
      default:
        return 1500;
    }
  }

  public startPlaying(): void {
    this.isPlaying = true;
    this.scheduleNextMove();
  }

  public stopPlaying(): void {
    this.isPlaying = false;
    if (this.moveInterval) {
      clearTimeout(this.moveInterval);
      this.moveInterval = null;
    }
  }

  public updateGameState(gameState: GameState): void {
    this.gameState = gameState;
  }

  private scheduleNextMove(): void {
    if (!this.isPlaying) return;

    this.moveInterval = setTimeout(() => {
      this.makeMove();
      this.scheduleNextMove();
    }, this.config.moveDelay);
  }

  private makeMove(): void {
    if (!this.gameState || this.gameState.gameOver) {
      this.stopPlaying();
      return;
    }

    const currentPlayer =
      this.gameState.players[this.gameState.currentPlayerIndex];
    if (currentPlayer !== this.playerIndex) {
      return; // Not bot's turn
    }

    const move = this.getBestMove();
    if (move) {
      // Emit move to server (this would be handled by the socket server)
      this.emitMove(move.i, move.j);
    }
  }

  private getBestMove(): { i: number; j: number } | null {
    if (!this.gameState) return null;

    const { board, rows, cols } = this.gameState;
    const currentPlayer =
      this.gameState.players[this.gameState.currentPlayerIndex];
    const validMoves: { i: number; j: number; score: number }[] = [];

    // Find all valid moves and score them
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const cell = board[i][j];

        // Can place on empty cells or own cells
        if (cell.owner === null || cell.owner === currentPlayer) {
          const score = this.evaluateMove(i, j);
          validMoves.push({ i, j, score });
        }
      }
    }

    if (validMoves.length === 0) return null;

    // Sort by score (higher is better)
    validMoves.sort((a, b) => b.score - a.score);

    // Add some randomness based on difficulty
    const randomness = this.getRandomness();
    if (Math.random() < randomness && validMoves.length > 1) {
      // Choose randomly from top moves
      const topMoves = validMoves.slice(0, Math.min(3, validMoves.length));
      const randomIndex = Math.floor(Math.random() * topMoves.length);
      return { i: topMoves[randomIndex].i, j: topMoves[randomIndex].j };
    }

    return { i: validMoves[0].i, j: validMoves[0].j };
  }

  private evaluateMove(i: number, j: number): number {
    if (!this.gameState) return 0;

    const { board, rows, cols } = this.gameState;
    const currentPlayer =
      this.gameState.players[this.gameState.currentPlayerIndex];
    let score = 0;

    // Base score for the position
    const criticalMass = this.getCriticalMass(i, j, rows, cols);
    score += criticalMass * 10; // Higher critical mass positions are better

    // Check if this move would cause an explosion
    const cell = board[i][j];
    const wouldExplode = cell.orbs + 1 >= criticalMass;
    if (wouldExplode) {
      score += 50; // Explosions are generally good
    }

    // Check neighboring cells
    const neighbors = this.getNeighbors(i, j, rows, cols);
    for (const [ni, nj] of neighbors) {
      const neighborCell = board[ni][nj];

      if (neighborCell.owner === null) {
        score += 5; // Empty neighbors are good
      } else if (neighborCell.owner === currentPlayer) {
        score += 2; // Own neighbors are okay
      } else {
        score += 15; // Enemy neighbors are great for taking over
      }
    }

    // Check for chain reaction potential
    if (wouldExplode) {
      for (const [ni, nj] of neighbors) {
        const neighborCell = board[ni][nj];
        const neighborCriticalMass = this.getCriticalMass(ni, nj, rows, cols);
        if (
          neighborCell.owner === currentPlayer &&
          neighborCell.orbs + 1 >= neighborCriticalMass
        ) {
          score += 30; // Chain reaction potential
        }
      }
    }

    // Defensive scoring - avoid moves that help opponents
    for (const [ni, nj] of neighbors) {
      const neighborCell = board[ni][nj];
      if (neighborCell.owner !== null && neighborCell.owner !== currentPlayer) {
        const neighborCriticalMass = this.getCriticalMass(ni, nj, rows, cols);
        if (neighborCell.orbs + 1 >= neighborCriticalMass) {
          score -= 20; // Don't help opponents explode
        }
      }
    }

    return score;
  }

  private getCriticalMass(
    i: number,
    j: number,
    rows: number,
    cols: number
  ): number {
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

  private getNeighbors(
    i: number,
    j: number,
    rows: number,
    cols: number
  ): Array<[number, number]> {
    const neighbors: Array<[number, number]> = [];
    const directions = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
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

  private getRandomness(): number {
    switch (this.config.difficulty) {
      case "easy":
        return 0.3; // 30% random
      case "medium":
        return 0.1; // 10% random
      case "hard":
        return 0.05; // 5% random
      default:
        return 0.1;
    }
  }

  private emitMove(i: number, j: number): void {
    // This would emit the move to the socket server
    // In a real implementation, this would use the socket connection

    // For now, we'll simulate this by having the socket server handle it
    // In the actual implementation, the bot would need access to the socket instance
  }
}
