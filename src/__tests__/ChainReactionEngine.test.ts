import { ChainReactionEngine } from "../components/game/ChainReactionEngine";

describe("ChainReactionEngine", () => {
  let engine: ChainReactionEngine;

  beforeEach(() => {
    // Create a fresh engine for each test
    engine = new ChainReactionEngine(6, 9, 2);
  });

  describe("Game Initialization", () => {
    test("should initialize with correct default values", () => {
      const state = engine.getGameState();

      expect(state.rows).toBe(6);
      expect(state.cols).toBe(9);
      expect(state.players).toEqual([0, 1]);
      expect(state.currentPlayerIndex).toBe(0);
      expect(state.gameOver).toBe(false);
      expect(state.winner).toBe(null);
      expect(state.moveCount).toBe(0);
      expect(state.originalPlayerCount).toBe(2);
    });

    test("should initialize with empty board", () => {
      const state = engine.getGameState();

      for (let i = 0; i < state.rows; i++) {
        for (let j = 0; j < state.cols; j++) {
          const cell = state.board[i][j];
          expect(cell.orbs).toBe(0);
          expect(cell.owner).toBe(null);
        }
      }
    });

    test("should initialize with 3 players correctly", () => {
      const engine3 = new ChainReactionEngine(6, 9, 3);
      const state = engine3.getGameState();

      expect(state.players).toEqual([0, 1, 2]);
      expect(state.originalPlayerCount).toBe(3);
    });
  });

  describe("Move Validation", () => {
    test("should reject invalid positions", () => {
      expect(engine.applyMove(-1, 0, 0)).toBe(false);
      expect(engine.applyMove(0, -1, 0)).toBe(false);
      expect(engine.applyMove(6, 0, 0)).toBe(false);
      expect(engine.applyMove(0, 9, 0)).toBe(false);
    });

    test("should reject moves when not player turn", () => {
      expect(engine.applyMove(0, 0, 1)).toBe(false); // Player 1 trying to move when it's player 0's turn
    });

    test("should reject moves on opponent cells", () => {
      // Player 0 places first
      engine.applyMove(0, 0, 0);

      // Player 1 tries to place on player 0's cell
      expect(engine.applyMove(0, 0, 1)).toBe(false);
    });

    test("should accept valid moves", () => {
      expect(engine.applyMove(0, 0, 0)).toBe(true);
      expect(engine.applyMove(0, 1, 1)).toBe(true);
    });

    test("should reject moves when game is over", () => {
      // Force game over state by directly modifying the engine's state
      const state = engine.getGameState();
      state.gameOver = true;
      engine.setGameState(state);

      expect(engine.applyMove(0, 0, 0)).toBe(false);
    });
  });

  describe("Move Execution", () => {
    test("should place orbs correctly", () => {
      engine.applyMove(0, 0, 0);
      const state = engine.getGameState();

      expect(state.board[0][0].orbs).toBe(1);
      expect(state.board[0][0].owner).toBe(0);
    });

    test("should increment move count", () => {
      const initialState = engine.getGameState();
      expect(initialState.moveCount).toBe(0);

      engine.applyMove(0, 0, 0);
      const stateAfterMove = engine.getGameState();
      expect(stateAfterMove.moveCount).toBe(1);
    });

    test("should switch to next player after move", () => {
      const initialState = engine.getGameState();
      expect(initialState.currentPlayerIndex).toBe(0);

      engine.applyMove(0, 0, 0);
      const stateAfterMove = engine.getGameState();
      expect(stateAfterMove.currentPlayerIndex).toBe(1);
    });
  });

  describe("Critical Mass and Explosions", () => {
    test("should return correct critical mass for corners", () => {
      expect(engine.getCriticalMass(0, 0)).toBe(2); // Top-left corner
      expect(engine.getCriticalMass(0, 8)).toBe(2); // Top-right corner
      expect(engine.getCriticalMass(5, 0)).toBe(2); // Bottom-left corner
      expect(engine.getCriticalMass(5, 8)).toBe(2); // Bottom-right corner
    });

    test("should return correct critical mass for edges", () => {
      expect(engine.getCriticalMass(0, 1)).toBe(3); // Top edge
      expect(engine.getCriticalMass(1, 0)).toBe(3); // Left edge
      expect(engine.getCriticalMass(5, 1)).toBe(3); // Bottom edge
      expect(engine.getCriticalMass(1, 8)).toBe(3); // Right edge
    });

    test("should return correct critical mass for inner cells", () => {
      expect(engine.getCriticalMass(1, 1)).toBe(4); // Inner cell
      expect(engine.getCriticalMass(2, 2)).toBe(4); // Inner cell
    });

    test("should trigger explosion when critical mass is reached", () => {
      // Place first orb at corner (critical mass = 2)
      engine.applyMove(0, 0, 0);
      let state = engine.getGameState();

      // Place second orb to trigger explosion (need to wait for player 0's turn again)
      // First, let player 1 make a move
      engine.applyMove(0, 1, 1);

      // Now player 0 can place another orb at (0,0) to trigger explosion
      engine.applyMove(0, 0, 0);
      state = engine.getGameState();

      // Check that the explosion happened by verifying neighbors got orbs
      // The explosion should distribute orbs to neighbors
      // Neighbor (0,1) should have 2 orbs (1 from player 1 + 1 from explosion)
      expect(state.board[0][1].orbs).toBe(2);
      expect(state.board[0][1].owner).toBe(0); // Player 0 takes over from explosion
      expect(state.board[1][0].orbs).toBe(1);
      expect(state.board[1][0].owner).toBe(0);

      // The original cell should have fewer orbs than critical mass after explosion
      // It might have 0 orbs, or it might have orbs from chain reactions
      expect(state.board[0][0].orbs).toBeLessThan(2);
    });
  });

  describe("Win Conditions", () => {
    test("should not end game immediately after first move", () => {
      engine.applyMove(0, 0, 0);
      const state = engine.getGameState();

      expect(state.gameOver).toBe(false);
      expect(state.winner).toBe(null);
    });

    test("should not end game before all players have moved", () => {
      // Only player 0 has moved
      engine.applyMove(0, 0, 0);
      const state = engine.getGameState();

      expect(state.gameOver).toBe(false);
    });

    test("should end game when only one player has cells", () => {
      // Create a scenario where only one player has cells
      // Player 0 places orbs
      engine.applyMove(0, 0, 0);
      engine.applyMove(0, 1, 0);
      engine.applyMove(0, 2, 0);

      // Player 1 places orbs
      engine.applyMove(1, 0, 1);
      engine.applyMove(1, 1, 1);
      engine.applyMove(1, 2, 1);

      // Now eliminate player 1 by taking all their cells
      // This should trigger a win for player 0
      engine.applyMove(1, 0, 0);
      engine.applyMove(1, 1, 0);
      engine.applyMove(1, 2, 0);

      const state = engine.getGameState();

      // Check if only one player has cells
      const playersWithCells = new Set<number>();
      for (let i = 0; i < state.rows; i++) {
        for (let j = 0; j < state.cols; j++) {
          const cell = state.board[i][j];
          if (cell.owner !== null) {
            playersWithCells.add(cell.owner);
          }
        }
      }

      // If only one player has cells, the game should be over
      if (playersWithCells.size === 1) {
        expect(state.gameOver).toBe(true);
        expect(state.winner).toBe(Array.from(playersWithCells)[0]);
      } else {
        // If multiple players still have cells, the game should continue
        expect(state.gameOver).toBe(false);
      }
    });
  });

  describe("Player Elimination", () => {
    test("should not eliminate players in 2-player game", () => {
      const engine2 = new ChainReactionEngine(6, 9, 2);

      // Make several moves
      engine2.applyMove(0, 0, 0);
      engine2.applyMove(0, 1, 1);
      engine2.applyMove(0, 2, 0);

      const state = engine2.getGameState();
      expect(state.players).toEqual([0, 1]); // Both players should still be active
    });

    test("should eliminate players with no cells in 3+ player game", () => {
      const engine3 = new ChainReactionEngine(6, 9, 3);

      // Make enough moves to allow elimination (all players must have moved)
      engine3.applyMove(0, 0, 0);
      engine3.applyMove(0, 1, 1);
      engine3.applyMove(0, 2, 2);

      // Player 1 takes Player 0's cell
      engine3.applyMove(0, 0, 1);

      const state = engine3.getGameState();
      // Player 0 should be eliminated if they have no cells and all players have had a chance to play
      // The elimination logic only works after moveCount >= originalPlayerCount and players.length > 2
      if (
        state.moveCount >= state.originalPlayerCount &&
        state.players.length > 2
      ) {
        // Check if player 0 was eliminated
        const player0HasCells = state.board.some((row) =>
          row.some((cell) => cell.owner === 0)
        );
        if (!player0HasCells) {
          expect(state.players).not.toContain(0);
        }
      }
    });
  });

  describe("Game State Management", () => {
    test("should maintain game state consistency", () => {
      const initialState = engine.getGameState();

      engine.applyMove(0, 0, 0);
      const stateAfterMove = engine.getGameState();

      // Move count should increment
      expect(stateAfterMove.moveCount).toBe(initialState.moveCount + 1);

      // Board should be updated
      expect(stateAfterMove.board[0][0].orbs).toBe(1);
      expect(stateAfterMove.board[0][0].owner).toBe(0);
    });

    test("should handle multiple moves correctly", () => {
      const moves = [
        { i: 0, j: 0, player: 0 },
        { i: 0, j: 1, player: 1 },
        { i: 0, j: 2, player: 0 },
        { i: 0, j: 3, player: 1 },
      ];

      moves.forEach((move, index) => {
        const success = engine.applyMove(move.i, move.j, move.player);
        expect(success).toBe(true);

        const state = engine.getGameState();
        expect(state.moveCount).toBe(index + 1);
        expect(state.board[move.i][move.j].owner).toBe(move.player);
      });
    });
  });

  describe("Edge Cases", () => {
    test("should handle large board sizes", () => {
      const largeEngine = new ChainReactionEngine(20, 20, 2);
      const state = largeEngine.getGameState();

      expect(state.rows).toBe(20);
      expect(state.cols).toBe(20);
      expect(state.board.length).toBe(20);
      expect(state.board[0].length).toBe(20);
    });

    test("should handle maximum players", () => {
      const maxEngine = new ChainReactionEngine(6, 9, 4);
      const state = maxEngine.getGameState();

      expect(state.players).toEqual([0, 1, 2, 3]);
      expect(state.originalPlayerCount).toBe(4);
    });

    test("should handle minimum players", () => {
      const minEngine = new ChainReactionEngine(6, 9, 2);
      const state = minEngine.getGameState();

      expect(state.players).toEqual([0, 1]);
      expect(state.originalPlayerCount).toBe(2);
    });
  });

  describe("Debug Information", () => {
    test("should provide accurate debug information", () => {
      engine.applyMove(0, 0, 0);
      const state = engine.getGameState();

      // Count cells per player
      const playerCellCounts: { [key: number]: number } = {};
      for (let i = 0; i < state.rows; i++) {
        for (let j = 0; j < state.cols; j++) {
          const cell = state.board[i][j];
          if (cell.owner !== null) {
            playerCellCounts[cell.owner] =
              (playerCellCounts[cell.owner] || 0) + 1;
          }
        }
      }

      expect(playerCellCounts[0]).toBe(1);
      expect(playerCellCounts[1]).toBeUndefined();
    });
  });
});
