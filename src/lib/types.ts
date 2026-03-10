import { Timestamp } from "firebase/firestore";

export type GameSession = {
  id: string;
  playerProfileId: string;
  playerName: string;
  totalPointsEarned: number;
  createdAt: Timestamp;
};
