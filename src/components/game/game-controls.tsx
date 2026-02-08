"use client";

import { RotateCcw, Users, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import type { GameMode, Difficulty } from '@/lib/types';

type GameControlsProps = {
  gameMode: GameMode;
  onGameModeChange: (mode: GameMode) => void;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onReset: () => void;
};

export function GameControls({
  gameMode,
  onGameModeChange,
  difficulty,
  onDifficultyChange,
  onReset,
}: GameControlsProps) {
  return (
    <div className="flex flex-col gap-4 w-full">
      <Separator />
      <div className="flex justify-between w-full items-center">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-muted-foreground" />
          <Select value={gameMode} onValueChange={onGameModeChange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Game Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pvc">vs. AI</SelectItem>
              <SelectItem value="pvp">vs. Player</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="ghost" size="icon" onClick={onReset} aria-label="Reset Game">
          <RotateCcw className="w-5 h-5" />
        </Button>
      </div>
      {gameMode === 'pvc' && (
        <div className="flex justify-between w-full items-center">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-muted-foreground" />
            <Select value={difficulty} onValueChange={onDifficultyChange}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
                <SelectItem value="impossible">Impossible</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
}
