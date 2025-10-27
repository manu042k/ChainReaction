import { renderHook, act } from "@testing-library/react";
import { useGameState } from "../hooks/useGameState";

// Mock the ChainReactionEngine
jest.mock("../components/game/ChainReactionEngine", () => {
  return {
    ChainReactionEngine: jest.fn().mockImplementation(() => ({
      getGameState: jest.fn().mockReturnValue({
        board: Array(6)
          .fill(null)
          .map(() =>
            Array(9)
              .fill(null)
              .map(() => ({ orbs: 0, owner: null }))
          ),
        players: [0, 1],
        currentPlayerIndex: 0,
        winner: null,
        gameOver: false,
        rows: 6,
        cols: 9,
        moveCount: 0,
        originalPlayerCount: 2,
      }),
      applyMove: jest.fn().mockReturnValue(true),
      setGameState: jest.fn(),
    })),
  };
});

describe("useGameState Hook", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should initialize with correct default values", () => {
    const { result } = renderHook(() => useGameState(9, 6, 2));

    expect(result.current.gameEngine).toBeDefined();
    expect(result.current.gameState).toBeDefined();
    expect(result.current.canUndo).toBe(false);
  });

  test("should provide makeMove function", () => {
    const { result } = renderHook(() => useGameState(9, 6, 2));

    expect(typeof result.current.makeMove).toBe("function");
    expect(typeof result.current.undoMove).toBe("function");
    expect(typeof result.current.initializeGame).toBe("function");
  });

  test("should call applyMove when makeMove is called", () => {
    const { result } = renderHook(() => useGameState(9, 6, 2));

    act(() => {
      result.current.makeMove(0, 0);
    });

    expect(result.current.gameEngine?.applyMove).toHaveBeenCalledWith(0, 0, 0);
  });

  test("should handle game state updates", () => {
    const { result } = renderHook(() => useGameState(9, 6, 2));

    // Mock game state change
    const mockGameState = {
      board: Array(6)
        .fill(null)
        .map(() =>
          Array(9)
            .fill(null)
            .map(() => ({ orbs: 0, owner: null }))
        ),
      players: [0, 1],
      currentPlayerIndex: 1,
      winner: null,
      gameOver: false,
      rows: 6,
      cols: 9,
      moveCount: 1,
      originalPlayerCount: 2,
    };

    if (result.current.gameEngine) {
      (result.current.gameEngine.getGameState as jest.Mock).mockReturnValue(
        mockGameState
      );
    }

    act(() => {
      result.current.makeMove(0, 0);
    });

    expect(result.current.gameState).toEqual(mockGameState);
  });
});
