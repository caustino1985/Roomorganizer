export interface ClutterHotspot {
  id: string;
  name: string;
  description: string;
  severity: "high" | "medium" | "low";
}

export interface DeclutterStep {
  id: string;
  title: string;
  description: string;
  timeEstimate: string; // e.g., "15 mins", "1 hour"
  phase: "immediate" | "weekend" | "longterm";
  completed?: boolean;
}

export interface StorageIdea {
  item: string;
  purpose: string;
  diyAlternative: string;
}

export interface RoomAnalysis {
  id: string;
  roomName: string;
  roomType: string;
  clutterRating: number; // 1 to 10
  summary: string;
  clutterHotspots: ClutterHotspot[];
  declutterSteps: DeclutterStep[];
  storageIdeas: StorageIdea[];
  layoutTips: string[];
  imageUrl: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  createdAt: string;
}
