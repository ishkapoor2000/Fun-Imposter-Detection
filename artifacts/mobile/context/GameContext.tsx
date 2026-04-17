import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Player = {
  id: string;
  name: string;
  score: number;
  gamesPlayed: number;
};

export type GameSession = {
  players: string[];
  imposterIndex: number;
  word: string;
  theme: string;
  revealed: boolean[];
};

type GameContextType = {
  players: Player[];
  currentSession: GameSession | null;
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  clearPlayers: () => void;
  startGame: (playerNames: string[], theme: string) => void;
  markRevealed: (index: number) => void;
  endGame: (imposterCaught: boolean, imposterIndex: number) => void;
  resetSession: () => void;
  saveToStorage: () => Promise<void>;
};

const GameContext = createContext<GameContextType | undefined>(undefined);

const STORAGE_KEY = "imposter_words_players";

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentSession, setCurrentSession] = useState<GameSession | null>(
    null
  );

  useEffect(() => {
    loadFromStorage();
  }, []);

  const loadFromStorage = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        setPlayers(JSON.parse(data));
      }
    } catch {}
  };

  const saveToStorage = useCallback(async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(players));
    } catch {}
  }, [players]);

  useEffect(() => {
    if (players.length > 0) {
      saveToStorage();
    }
  }, [players, saveToStorage]);

  const addPlayer = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const id =
      Date.now().toString() + Math.random().toString(36).substring(2, 9);
    setPlayers((prev) => [
      ...prev,
      { id, name: trimmed, score: 0, gamesPlayed: 0 },
    ]);
  };

  const removePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const clearPlayers = () => {
    setPlayers([]);
    AsyncStorage.removeItem(STORAGE_KEY);
  };

  const startGame = (playerNames: string[], theme: string) => {
    const { getRandomWordPair } = require("../data/wordPairs");
    const pair = getRandomWordPair(theme);
    const wordToUse = Math.random() < 0.5 ? pair.wordA : pair.wordB;
    const imposterIndex = Math.floor(Math.random() * playerNames.length);

    setCurrentSession({
      players: playerNames,
      imposterIndex,
      word: wordToUse,
      theme,
      revealed: new Array(playerNames.length).fill(false),
    });
  };

  const markRevealed = (index: number) => {
    setCurrentSession((prev) => {
      if (!prev) return prev;
      const revealed = [...prev.revealed];
      revealed[index] = true;
      return { ...prev, revealed };
    });
  };

  const endGame = (imposterCaught: boolean, imposterIdx: number) => {
    if (!currentSession) return;

    setPlayers((prev) => {
      const updated = prev.map((player) => {
        const idx = currentSession.players.indexOf(player.name);
        if (idx === -1) return player;

        let score = player.score;
        if (idx === imposterIdx) {
          if (!imposterCaught) score += 2;
        } else {
          if (imposterCaught) score += 1;
        }
        return { ...player, score, gamesPlayed: player.gamesPlayed + 1 };
      });
      return updated;
    });
  };

  const resetSession = () => {
    setCurrentSession(null);
  };

  return (
    <GameContext.Provider
      value={{
        players,
        currentSession,
        addPlayer,
        removePlayer,
        clearPlayers,
        startGame,
        markRevealed,
        endGame,
        resetSession,
        saveToStorage,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within GameProvider");
  return context;
}
