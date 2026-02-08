"use client";

import { RotateCcw, Users, Award, LayoutGrid, BrainCircuit, Undo2, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import type { GameMode, Difficulty } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type GameControlsProps = {
  gameMode: GameMode;
  onGameModeChange: (mode: GameMode) => void;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onReset: () => void;
  gridSize: number;
  onGridSizeChange: (size: string) => void;
  onUndo: () => void;
  onHint: () => void;
  onOpenShop: () => void;
  diamonds: number;
  undoPossible: boolean;
};

const HINT_COST = 50;
const UNDO_COST = 70;

export function GameControls({
  gameMode,
  onGameModeChange,
  difficulty,
  onDifficultyChange,
  onReset,
  gridSize,
  onGridSizeChange,
  onUndo,
  onHint,
  onOpenShop,
  diamonds,
  undoPossible,
}: GameControlsProps) {
  return (
    <TooltipProvider>
      <div className="flex flex-col gap-4 w-full">
        <div className="flex justify-center gap-2">
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={onHint} disabled={diamonds < HINT_COST}>
                        <BrainCircuit className="w-5 h-5" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Hint ({HINT_COST} Diamonds)</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={onUndo} disabled={diamonds < UNDO_COST || !undoPossible}>
                        <Undo2 className="w-5 h-5" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Undo ({UNDO_COST} Diamonds)</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                     <Button variant="outline" size="icon" onClick={onOpenShop}>
                        <ShoppingCart className="w-5 h-5" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Open Shop</p>
                </TooltipContent>
            </Tooltip>
        </div>
        <Separator />
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-muted-foreground" />
            <Select value={String(gridSize)} onValueChange={onGridSizeChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Grid Size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">3x3</SelectItem>
                <SelectItem value="4">4x4</SelectItem>
                <SelectItem value="5">5x5</SelectItem>
                <SelectItem value="6">6x6</SelectItem>
                <SelectItem value="7">7x7</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-muted-foreground" />
            <Select value={gameMode} onValueChange={onGameModeChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Game Mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pvc">vs. AI</SelectItem>
                <SelectItem value="pvp">vs. Player</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {gameMode === 'pvc' && (
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-muted-foreground" />
            <Select value={difficulty} onValueChange={onDifficultyChange}>
              <SelectTrigger className="w-full">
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
        )}
        <Button variant="outline" onClick={onReset} className="w-full">
          <RotateCcw className="w-4 h-4 mr-2" />
          Reset Game
        </Button>
      </div>
    </TooltipProvider>
  );
}
