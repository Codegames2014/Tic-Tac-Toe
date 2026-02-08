"use client";

import { useMemo } from 'react';
import type { Player } from '@/lib/types';

type GameStatusProps = {
  winner: Player | null;
  isDraw: boolean;
  isAiThinking: boolean;
  currentPlayer: Player;
};

export function GameStatus({ winner, isDraw, isAiThinking, currentPlayer }: GameStatusProps) {
  const statusText = useMemo(() => {
    if (winner) return `Player ${winner} wins!`;
    if (isDraw) return "It's a draw!";
    if (isAiThinking) return "AI is thinking...";
    return `Player ${currentPlayer}'s turn`;
  }, [winner, isDraw, currentPlayer, isAiThinking]);

  return <p className="text-muted-foreground h-6 text-center">{statusText}</p>;
}
