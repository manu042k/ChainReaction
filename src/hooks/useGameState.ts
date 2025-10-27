import { useState, useCallback, useEffect } from "react";
import {
  ChainReactionEngine,
  GameState,
} from "../components/game/ChainReactionEngine";
import { GameHistory } from "../types/game";

export const useGameState = (
  boardX: number,
  boardY: number,
  numPlayers: number
) => {
  const [gameEngine, setGameEngine] = useState<ChainReactionEngine | null>(
    null
  );
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [gameHistory, setGameHistory] = useState<GameHistory[]>([]);
  const [canUndo, setCanUndo] = useState(false);

  const initializeGame = useCallback(() => {
    const engine = new ChainReactionEngine(boardX, boardY, numPlayers);
    setGameEngine(engine);
    setGameState(engine.getGameState());
    setGameHistory([]);
    setCanUndo(false);
  }, [boardX, boardY, numPlayers]);

  const initializeGameWithPlayers = useCallback(
    (playerCount: number) => {
      const engine = new ChainReactionEngine(boardX, boardY, playerCount);
      setGameEngine(engine);
      setGameState(engine.getGameState());
      setGameHistory([]);
      setCanUndo(false);
    },
    [boardX, boardY]
  );

  const addPlayerToGame = useCallback(() => {
    if (gameEngine && gameState && !gameState.gameOver) {
      const success = gameEngine.addPlayer();
      if (success) {
        setGameState(gameEngine.getGameState());
      }
    }
  }, [gameEngine, gameState]);

  const removePlayerFromGame = useCallback(() => {
    if (gameEngine && gameState && !gameState.gameOver) {
      const success = gameEngine.removePlayer();
      if (success) {
        setGameState(gameEngine.getGameState());
      }
    }
  }, [gameEngine, gameState]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    if (gameEngine) {
      setGameState(gameEngine.getGameState());
    }
  }, [gameEngine]);

  const saveGameState = useCallback(() => {
    if (!gameState) return;
    const currentState = { gameState: { ...gameState } };
    setGameHistory((prev) => [...prev, currentState]);
    setCanUndo(true);
  }, [gameState]);

  const undoMove = useCallback(() => {
    if (gameHistory.length === 0 || !gameEngine) return;

    const previousState = gameHistory[gameHistory.length - 1];
    const newEngine = new ChainReactionEngine(
      previousState.gameState.rows,
      previousState.gameState.cols,
      previousState.gameState.originalPlayerCount
    );
    newEngine.setGameState(previousState.gameState);

    setGameEngine(newEngine);
    setGameState(newEngine.getGameState());
    setGameHistory((prev) => prev.slice(0, -1));
    setCanUndo(gameHistory.length > 1);
  }, [gameHistory, gameEngine]);

  const makeMove = useCallback(
    (i: number, j: number) => {
      if (!gameEngine || !gameState || gameState.gameOver) return false;

      saveGameState();
      const success = gameEngine.applyMove(
        i,
        j,
        gameState.players[gameState.currentPlayerIndex]
      );

      if (success) {
        setGameState(gameEngine.getGameState());
        return true;
      }
      return false;
    },
    [gameEngine, gameState, saveGameState]
  );

  return {
    gameEngine,
    gameState,
    canUndo,
    initializeGame,
    initializeGameWithPlayers,
    makeMove,
    undoMove,
    addPlayerToGame,
    removePlayerFromGame,
  };
};
