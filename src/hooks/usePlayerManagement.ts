import { useState, useCallback } from "react";
import { GAME_CONFIG } from "../constants/game";

export const usePlayerManagement = (initialPlayers: number = 2) => {
  const [numPlayers, setNumPlayers] = useState(initialPlayers);

  const addPlayer = useCallback(() => {
    if (numPlayers < GAME_CONFIG.maxPlayers) {
      setNumPlayers((prev) => prev + 1);
    }
  }, [numPlayers]);

  const removePlayer = useCallback(() => {
    if (numPlayers > GAME_CONFIG.minPlayers) {
      setNumPlayers((prev) => prev - 1);
    }
  }, [numPlayers]);

  const getPlayerInfo = (index: number) => ({
    id: index,
    color: GAME_CONFIG.playerColors[index],
    name: GAME_CONFIG.playerNames[index],
  });

  const getCurrentPlayerInfo = (currentPlayerIndex: number) => {
    return getPlayerInfo(currentPlayerIndex);
  };

  return {
    numPlayers,
    addPlayer,
    removePlayer,
    getPlayerInfo,
    getCurrentPlayerInfo,
    canAddPlayer: numPlayers < GAME_CONFIG.maxPlayers,
    canRemovePlayer: numPlayers > GAME_CONFIG.minPlayers,
  };
};
