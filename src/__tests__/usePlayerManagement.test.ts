import { renderHook, act } from "@testing-library/react";
import { usePlayerManagement } from "../hooks/usePlayerManagement";

describe("usePlayerManagement Hook", () => {
  test("should initialize with default values", () => {
    const { result } = renderHook(() => usePlayerManagement());

    expect(result.current.numPlayers).toBe(2);
    expect(result.current.canAddPlayer).toBe(true);
    expect(result.current.canRemovePlayer).toBe(false);
  });

  test("should initialize with custom player count", () => {
    const { result } = renderHook(() => usePlayerManagement(3));

    expect(result.current.numPlayers).toBe(3);
    expect(result.current.canAddPlayer).toBe(true);
    expect(result.current.canRemovePlayer).toBe(true);
  });

  test("should add player correctly", () => {
    const { result } = renderHook(() => usePlayerManagement(2));

    act(() => {
      result.current.addPlayer();
    });

    expect(result.current.numPlayers).toBe(3);
    expect(result.current.canAddPlayer).toBe(true);
    expect(result.current.canRemovePlayer).toBe(true);
  });

  test("should remove player correctly", () => {
    const { result } = renderHook(() => usePlayerManagement(3));

    act(() => {
      result.current.removePlayer();
    });

    expect(result.current.numPlayers).toBe(2);
    expect(result.current.canAddPlayer).toBe(true);
    expect(result.current.canRemovePlayer).toBe(false);
  });

  test("should not add player beyond maximum", () => {
    const { result } = renderHook(() => usePlayerManagement(4));

    act(() => {
      result.current.addPlayer();
    });

    expect(result.current.numPlayers).toBe(4);
    expect(result.current.canAddPlayer).toBe(false);
  });

  test("should not remove player below minimum", () => {
    const { result } = renderHook(() => usePlayerManagement(2));

    act(() => {
      result.current.removePlayer();
    });

    expect(result.current.numPlayers).toBe(2);
    expect(result.current.canRemovePlayer).toBe(false);
  });

  test("should provide correct player info", () => {
    const { result } = renderHook(() => usePlayerManagement(3));

    const playerInfo = result.current.getPlayerInfo(0);
    expect(playerInfo).toEqual({
      id: 0,
      color: "#00A8CD",
      name: "Blue",
    });

    const currentPlayerInfo = result.current.getCurrentPlayerInfo(1);
    expect(currentPlayerInfo).toEqual({
      id: 1,
      color: "#CD00C5",
      name: "Pink",
    });
  });
});
