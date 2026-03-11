import { Timestamp } from "firebase/firestore";

export type GameSession = {
  id: string;
  playerProfileId: string;
  playerName: string;
  totalPointsEarned: number;
  createdAt: Timestamp;
};

export type PlayerProfile = {
  id: string;
  playerName: string;
  firstSessionDate: Timestamp;
  lastSessionDate: Timestamp;
  totalGamesPlayed: number;
  highestSessionScore: number;
};
