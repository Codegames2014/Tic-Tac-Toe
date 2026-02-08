export type Player = 'X' | 'O';
export type SquareValue = Player | null;
export type BoardState = SquareValue[];
export type GameMode = 'pvc' | 'pvp'; // Player vs Computer, Player vs Player
export type Difficulty = 'easy' | 'medium' | 'hard' | 'impossible';
