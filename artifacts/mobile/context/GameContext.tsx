import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { getRandomWordPair } from "../data/wordPairs";

export type Player = {
  id: string;
  name: string;
  score: number;
  gamesPlayed: number;
};

export type ScoreEvent = {
  playerName: string;
  delta: number;
  reason: string;
};

export type GameSession = {
  players: string[];
  imposterIndex: number;
  word: string;
  imposterWord: string;
  theme: string;
  revealed: boolean[];
  votes: Record<number, number>; // voterIndex -> suspectIndex
  round: number;
};

type GameContextType = {
  players: Player[];
  currentSession: GameSession | null;
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  clearPlayers: () => void;
  startGame: (playerNames: string[], theme: string) => void;
  nextRound: () => void;
  markRevealed: (index: number) => void;
  castVote: (voterIndex: number, suspectIndex: number) => void;
  calculateScores: () => ScoreEvent[];
  applyScores: (events: ScoreEvent[]) => void;
  resetSession: () => void;
};

const GameContext = createContext<GameContextType | undefined>(undefined);
const STORAGE_KEY = "imposter_words_players_v2";

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentSession, setCurrentSession] = useState<GameSession | null>(null);

  useEffect(() => { loadFromStorage(); }, []);

  const loadFromStorage = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) setPlayers(JSON.parse(data));
    } catch {}
  };

  const saveToStorage = useCallback(async (updated: Player[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }, []);

  const addPlayer = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    setPlayers((prev) => {
      const updated = [...prev, { id, name: trimmed, score: 0, gamesPlayed: 0 }];
      saveToStorage(updated);
      return updated;
    });
  };

  const removePlayer = (id: string) => {
    setPlayers((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      saveToStorage(updated);
      return updated;
    });
  };

  const clearPlayers = () => {
    setPlayers([]);
    AsyncStorage.removeItem(STORAGE_KEY);
  };

  const buildSession = (playerNames: string[], theme: string, round: number): GameSession => {
    const pair = getRandomWordPair(theme);
    // crew gets wordA, imposter gets wordB (decoy)
    const word = pair.wordA;
    const imposterWord = pair.wordB;
    const imposterIndex = Math.floor(Math.random() * playerNames.length);
    return {
      players: playerNames,
      imposterIndex,
      word,
      imposterWord,
      theme,
      revealed: new Array(playerNames.length).fill(false),
      votes: {},
      round,
    };
  };

  const startGame = (playerNames: string[], theme: string) => {
    // Register any new names in the player list
    setPlayers((prev) => {
      const existing = new Set(prev.map((p) => p.name));
      const newEntries = playerNames
        .filter((n) => !existing.has(n))
        .map((name) => ({
          id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
          name,
          score: 0,
          gamesPlayed: 0,
        }));
      const updated = [...prev, ...newEntries];
      saveToStorage(updated);
      return updated;
    });
    setCurrentSession(buildSession(playerNames, theme, 1));
  };

  const nextRound = () => {
    if (!currentSession) return;
    setCurrentSession(buildSession(currentSession.players, currentSession.theme, currentSession.round + 1));
  };

  const markRevealed = (index: number) => {
    setCurrentSession((prev) => {
      if (!prev) return prev;
      const revealed = [...prev.revealed];
      revealed[index] = true;
      return { ...prev, revealed };
    });
  };

  const castVote = (voterIndex: number, suspectIndex: number) => {
    setCurrentSession((prev) => {
      if (!prev) return prev;
      return { ...prev, votes: { ...prev.votes, [voterIndex]: suspectIndex } };
    });
  };

  const calculateScores = (): ScoreEvent[] => {
    if (!currentSession) return [];
    const { players: names, imposterIndex, votes } = currentSession;
    const n = names.length;

    // Count votes per suspect
    const voteCounts: Record<number, number> = {};
    for (let i = 0; i < n; i++) {
      const suspect = votes[i];
      if (suspect !== undefined) {
        voteCounts[suspect] = (voteCounts[suspect] || 0) + 1;
      }
    }

    const imposterVotes = voteCounts[imposterIndex] || 0;
    const nonImposters = names.length - 1;
    const totalVotes = Object.values(voteCounts).reduce((a, b) => a + b, 0);
    const maxVotes = Math.max(...Object.values(voteCounts), 0);

    // Is it a majority for imposter?
    const majority = Math.floor(n / 2) + 1;
    const imposterCaught = imposterVotes >= majority;

    // Is it a tie at the top?
    const topCount = maxVotes;
    const playersWithTopVotes = Object.values(voteCounts).filter((v) => v === topCount).length;
    const isTie = playersWithTopVotes > 1 && topCount === imposterVotes;

    // Did ALL non-imposters vote correctly?
    const allCorrect = imposterVotes === nonImposters;

    // Did imposter get ZERO votes?
    const stealthBonus = imposterVotes === 0;

    const events: ScoreEvent[] = [];

    if (isTie && !imposterCaught) {
      // Tie: no one scores, imposter +1
      events.push({ playerName: names[imposterIndex], delta: 1, reason: "Survived the confusion (tie)" });
    } else if (stealthBonus) {
      // Zero votes on imposter → +4 stealth bonus
      events.push({ playerName: names[imposterIndex], delta: 4, reason: "Stealth bonus! Zero votes" });
    } else if (!imposterCaught) {
      // Imposter not caught → +3
      events.push({ playerName: names[imposterIndex], delta: 3, reason: "Escaped undetected" });
    } else {
      // Imposter caught
      const pointsPerCorrect = allCorrect ? 3 : 2;
      const reason = allCorrect ? "Perfect round bonus!" : "Voted correctly";
      for (let i = 0; i < n; i++) {
        if (i !== imposterIndex && votes[i] === imposterIndex) {
          events.push({ playerName: names[i], delta: pointsPerCorrect, reason });
        }
      }
    }

    return events;
  };

  const applyScores = (events: ScoreEvent[]) => {
    if (!currentSession) return;
    const { players: names } = currentSession;
    setPlayers((prev) => {
      const updated = prev.map((player) => {
        const idx = names.indexOf(player.name);
        if (idx === -1) return player;
        const event = events.find((e) => e.playerName === player.name);
        const delta = event ? event.delta : 0;
        return { ...player, score: player.score + delta, gamesPlayed: player.gamesPlayed + 1 };
      });
      saveToStorage(updated);
      return updated;
    });
  };

  const resetSession = () => setCurrentSession(null);

  return (
    <GameContext.Provider value={{
      players,
      currentSession,
      addPlayer,
      removePlayer,
      clearPlayers,
      startGame,
      nextRound,
      markRevealed,
      castVote,
      calculateScores,
      applyScores,
      resetSession,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within GameProvider");
  return context;
}
