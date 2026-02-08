"use client";

import { Circle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BoardState, SquareValue } from '@/lib/types';

type SquareProps = {
  value: SquareValue;
  onClick: () => void;
  isWinning: boolean;
  isHinted: boolean;
  disabled: boolean;
};

function Square({ value, onClick, isWinning, isHinted, disabled }: SquareProps) {
  return (
    <button
      className={cn(
        "relative flex items-center justify-center aspect-square rounded-lg shadow-sm transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        isWinning ? "bg-accent scale-105 z-10" : "bg-card hover:bg-accent/50",
        isHinted && "bg-blue-300 animate-pulse",
        !value && "cursor-pointer",
        disabled && "cursor-not-allowed"
      )}
      onClick={onClick}
      aria-label={`Square ${value ? `is ${value}` : 'is empty'}`}
      disabled={disabled}
    >
      {value && (
        <div className="animate-pop-in w-full h-full flex items-center justify-center">
          {value === 'X' && <X className="w-3/4 h-3/4 text-primary" strokeWidth={3.5} />}
          {value === 'O' && <Circle className="w-3/4 h-3/4 text-destructive" strokeWidth={3.5} />}
        </div>
      )}
    </button>
  );
}

type GameBoardProps = {
  board: BoardState;
  onSquareClick: (index: number) => void;
  winningLine: number[];
  hintedSquare: number | null;
  disabled: boolean;
  gridSize: number;
};

export function GameBoard({ board, onSquareClick, winningLine, hintedSquare, disabled, gridSize }: GameBoardProps) {
  return (
    <div
      className="grid gap-2 w-full max-w-xs mx-auto aspect-square p-2 bg-primary/20 rounded-2xl shadow-lg"
      style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
    >
      {board.map((square, i) => (
        <Square
          key={i}
          value={square}
          onClick={() => onSquareClick(i)}
          isWinning={winningLine.includes(i)}
          isHinted={hintedSquare === i}
          disabled={disabled || !!square}
        />
      ))}
    </div>
  );
}
