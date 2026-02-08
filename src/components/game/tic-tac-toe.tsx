"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { calculateWinner, isBoardFull } from '@/lib/game-logic';
import type { BoardState, Player, GameMode, Difficulty } from '@/lib/types';
import { getSuggestedMove } from '@/ai/flows/ai-suggested-move';
import { adjustAIDifficulty } from '@/ai/flows/ai-difficulty-adjustment';

import { GameBoard } from './game-board';
import { GameStatus } from './game-status';
import { GameControls } from './game-controls';
import { CurrencyDisplay } from './currency-display';
import { ShopDialog, type DiamondPackage } from './shop-dialog';

const HUMAN_PLAYER: Player = 'X';
const AI_PLAYER: Player = 'O';

const COIN_REWARDS: { [key: number]: number } = { 3: 20, 4: 40, 5: 100, 6: 130, 7: 200 };
const DIFFICULTY_MULTIPLIERS: { [key: string]: number } = { easy: 1, medium: 2, hard: 3, impossible: 5 };
const UNDO_COST = 70;
const HINT_COST = 50;
const DIAMOND_PACKAGES: DiamondPackage[] = [
    { diamonds: 20, cost: 300 },
    { diamonds: 30, cost: 500 },
    { diamonds: 100, cost: 1220 },
];


export function TicTacToeGame() {
  const [gridSize, setGridSize] = useState(3);
  const [board, setBoard] = useState<BoardState>(Array(gridSize * gridSize).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>(HUMAN_PLAYER);
  const [gameMode, setGameMode] = useState<GameMode>('pvc');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const { toast } = useToast();

  const [coins, setCoins] = useState(0);
  const [diamonds, setDiamonds] = useState(0);
  const [moveHistory, setMoveHistory] = useState<BoardState[]>([]);
  const [hintedSquare, setHintedSquare] = useState<number | null>(null);
  const [isShopOpen, setIsShopOpen] = useState(false);

  const { winner, line: winningLine } = useMemo(() => calculateWinner(board, gridSize), [board, gridSize]);
  const isDraw = useMemo(() => isBoardFull(board) && !winner, [board, winner]);
  const isGameOver = !!winner || isDraw;

  const resetGame = useCallback(() => {
    setBoard(Array(gridSize * gridSize).fill(null));
    setCurrentPlayer(HUMAN_PLAYER);
    setMoveHistory([]);
    setHintedSquare(null);
  }, [gridSize]);

  const handleGridSizeChange = useCallback((size: string) => {
    const newSize = parseInt(size, 10);
    setGridSize(newSize);
  }, []);

  useEffect(() => {
    resetGame();
  }, [gridSize, resetGame]);

  const handleGameModeChange = useCallback((mode: string) => {
    setGameMode(mode as GameMode);
    resetGame();
  }, [resetGame]);
  
  const handleDifficultyChange = useCallback((difficulty: string) => {
    setDifficulty(difficulty as Difficulty);
    resetGame();
  }, [resetGame]);

  const handleSquareClick = (index: number) => {
    if (isGameOver || board[index] || isAiThinking) {
      return;
    }
    
    setMoveHistory(prev => [...prev, board]);

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);
    
    const newWinnerInfo = calculateWinner(newBoard, gridSize);
    if (!newWinnerInfo.winner && !isBoardFull(newBoard)) {
      const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
      setCurrentPlayer(nextPlayer);
    }
  };
  
  useEffect(() => {
    if (gameMode === 'pvc' && currentPlayer === AI_PLAYER && !isGameOver) {
      setIsAiThinking(true);
      const makeAiMove = async () => {
        try {
          const availableSquares = board.map((sq, i) => sq === null ? i : -1).filter(i => i !== -1);
          
          const getPerfectMove = async () => {
            const response = await getSuggestedMove({ board, player: AI_PLAYER, gridSize });
            let move = response.move;
            if (board[move] !== null || move >= gridSize * gridSize) {
                return availableSquares[Math.floor(Math.random() * availableSquares.length)];
            }
            return move;
          };

          const getRandomMove = () => {
            return availableSquares[Math.floor(Math.random() * availableSquares.length)];
          };

          let move: number;

          switch (difficulty) {
            case 'easy': move = getRandomMove(); break;
            case 'medium': move = Math.random() < 0.5 ? await getPerfectMove() : getRandomMove(); break;
            case 'hard': move = Math.random() < 0.9 ? await getPerfectMove() : getRandomMove(); break;
            case 'impossible': move = await getPerfectMove(); break;
            default: move = await getPerfectMove(); break;
          }
          
          if (board[move] === null) {
            const newBoard = [...board];
            newBoard[move] = AI_PLAYER;
            
            setTimeout(() => {
              setMoveHistory(prev => [...prev, board]);
              setBoard(newBoard);
              const newWinnerInfo = calculateWinner(newBoard, gridSize);
              if (!newWinnerInfo.winner && !isBoardFull(newBoard)) {
                setCurrentPlayer(HUMAN_PLAYER);
              }
              setIsAiThinking(false);
            }, 500);
          } else {
            setIsAiThinking(false);
          }
        } catch (error) {
          console.error("AI move failed:", error);
          toast({ variant: "destructive", title: "AI Error", description: "The AI failed to make a move." });
          setIsAiThinking(false);
        }
      };
      makeAiMove();
    }
  }, [currentPlayer, gameMode, isGameOver, board, difficulty, toast, gridSize]);
  
  const [gameHistory, setGameHistory] = useState<('win' | 'loss' | 'draw')[]>([]);
  useEffect(() => {
    if (isGameOver) {
        if(gameMode === 'pvc' && winner === HUMAN_PLAYER) {
            const baseReward = COIN_REWARDS[gridSize] || 0;
            const multiplier = DIFFICULTY_MULTIPLIERS[difficulty] || 1;
            const earnedCoins = baseReward * multiplier;
            if (earnedCoins > 0) {
              setCoins(prev => prev + earnedCoins);
              toast({
                title: "You won!",
                description: `You earned ${earnedCoins} coins.`,
              });
            }
        }

        if (gameMode === 'pvc') {
          const result = winner === HUMAN_PLAYER ? 'win' : (winner === AI_PLAYER ? 'loss' : 'draw');
          setGameHistory(prevHistory => {
            const newHistory = [...prevHistory, result];
            if (newHistory.length > 0 && newHistory.length % 5 === 0) {
                const wins = newHistory.slice(-5).filter(r => r === 'win').length;
                const playerWinRate = wins / 5;
                
                adjustAIDifficulty({ playerWinRate, currentDifficulty: difficulty })
                  .then(res => {
                    if (res.newDifficulty !== difficulty) {
                      setDifficulty(res.newDifficulty);
                      toast({
                        title: "Difficulty Adjusted!",
                        description: `AI difficulty is now set to ${res.newDifficulty}.`,
                      });
                    }
                  })
                  .catch(err => console.error("Failed to adjust difficulty", err));
            }
            return newHistory;
          });
        }
    }
  }, [isGameOver, gameMode, winner, difficulty, toast, setDifficulty, gridSize]);

  const handleHint = async () => {
    if (diamonds < HINT_COST) {
      toast({ variant: 'destructive', title: "Not enough diamonds!" });
      return;
    }
    setDiamonds(d => d - HINT_COST);
    try {
      const response = await getSuggestedMove({ board, player: currentPlayer, gridSize });
      if (board[response.move] === null) {
        setHintedSquare(response.move);
        setTimeout(() => setHintedSquare(null), 2000);
      }
    } catch (error) {
      console.error("Hint failed:", error);
      toast({ variant: "destructive", title: "Hint Error", description: "Could not get a hint." });
      setDiamonds(d => d + HINT_COST); // Refund
    }
  };

  const handleUndo = () => {
    if (moveHistory.length === 0) return;
    if (diamonds < UNDO_COST) {
      toast({ variant: 'destructive', title: "Not enough diamonds!" });
      return;
    }
    setDiamonds(d => d - UNDO_COST);
    const lastBoard = moveHistory[moveHistory.length - 1];
    const xCount = lastBoard.filter(s => s === 'X').length;
    const oCount = lastBoard.filter(s => s === 'O').length;
    
    setBoard(lastBoard);
    setCurrentPlayer(xCount === oCount ? 'X' : 'O');
    setMoveHistory(m => m.slice(0, -1));
  };
  
  const handleBuyDiamonds = (pkg: DiamondPackage) => {
    if (coins < pkg.cost) {
      toast({ variant: 'destructive', title: "Not enough coins!" });
      return;
    }
    setCoins(c => c - pkg.cost);
    setDiamonds(d => d + pkg.diamonds);
    toast({ title: "Purchase successful!", description: `You got ${pkg.diamonds} diamonds.` });
  };


  return (
    <>
      <ShopDialog 
        isOpen={isShopOpen} 
        onOpenChange={setIsShopOpen}
        packages={DIAMOND_PACKAGES}
        onBuy={handleBuyDiamonds}
        currentCoins={coins}
        onUseHint={handleHint}
        onUseUndo={handleUndo}
        currentDiamonds={diamonds}
        hintCost={HINT_COST}
        undoCost={UNDO_COST}
        undoPossible={moveHistory.length > 0 && !isGameOver}
      />
      <Card className="w-full shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
        <CardHeader className="text-center space-y-4">
          <CardTitle className="text-3xl font-headline font-bold tracking-wider text-primary">
            Tic-Tac-Toe
          </CardTitle>
          <CurrencyDisplay coins={coins} diamonds={diamonds} />
          <GameStatus winner={winner} isDraw={isDraw} isAiThinking={isAiThinking} currentPlayer={currentPlayer} />
        </CardHeader>
        <CardContent className="flex justify-center">
          <GameBoard
            board={board}
            onSquareClick={handleSquareClick}
            winningLine={winningLine}
            hintedSquare={hintedSquare}
            disabled={isGameOver || isAiThinking}
            gridSize={gridSize}
          />
        </CardContent>
        <CardFooter>
          <GameControls
            gameMode={gameMode}
            onGameModeChange={handleGameModeChange}
            difficulty={difficulty}
            onDifficultyChange={handleDifficultyChange}
            onReset={resetGame}
            gridSize={gridSize}
            onGridSizeChange={handleGridSizeChange}
            onHint={handleHint}
            onUndo={handleUndo}
            onOpenShop={() => setIsShopOpen(true)}
            diamonds={diamonds}
            undoPossible={moveHistory.length > 0 && !isGameOver}
          />
        </CardFooter>
      </Card>
    </>
  );
}
