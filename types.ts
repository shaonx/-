
export enum ArrayState {
  IDLE = 'IDLE',          // Swords orbiting calmly
  ATTACK = 'ATTACK',      // Swords pointing at target
  DEFENSE = 'DEFENSE',    // Swords forming a protective sphere
  GREAT_GENG = 'GREAT_GENG' // The ultimate array with golden connections
}

export interface HandData {
  landmarks: { x: number; y: number; z: number }[];
  isPinching: boolean;
  isFist: boolean;
  isOpen: boolean;
  isTwoHands: boolean;
  pointerPos: { x: number; y: number };
}

export interface SwordConfig {
  count: number;
  color: string;
  glowColor: string;
}
