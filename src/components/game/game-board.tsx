"use client";

import { Circle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BoardState, SquareValue } from '@/lib/types';

type SquareProps = {
  value: SquareValue;
  onClick: () => void;
  isWinning: boolean;
  disabled: boolean;
};

function Square({ value, onClick, isWinning, disabled }: SquareProps) {
  return (
    <button
      className={cn(
        "relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-card rounded-lg shadow-sm transition-colors duration-300",
        "hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        isWinning ? "bg-accent" : "bg-background/50",
        !value && "cursor-pointer",
        disabled && "cursor-not-allowed"
      )}
      onClick={onClick}
      aria-label={`Square ${value ? `is ${value}` : 'is empty'}`}
      disabled={disabled}
    >
      {value && (
        <div className="animate-pop-in">
          {value === 'X' && <X className="w-12 h-12 sm:w-16 sm:h-16 text-primary" strokeWidth={3} />}
          {value === 'O' && <Circle className="w-12 h-12 sm:w-16 sm:h-16 text-destructive" strokeWidth={3} />}
        </div>
      )}
    </button>
  );
}

type GameBoardProps = {
  board: BoardState;
  onSquareClick: (index: number) => void;
  winningLine: number[];
  disabled: boolean;
};

export function GameBoard({ board, onSquareClick, winningLine, disabled }: GameBoardProps) {
  return (
    <div className="grid grid-cols-3 gap-2 mx-auto w-min bg-border/50 p-2 rounded-xl shadow-inner">
      {board.map((square, i) => (
        <Square
          key={i}
          value={square}
          onClick={() => onSquareClick(i)}
          isWinning={winningLine.includes(i)}
          disabled={disabled || !!square}
        />
      ))}
    </div>
  );
}
