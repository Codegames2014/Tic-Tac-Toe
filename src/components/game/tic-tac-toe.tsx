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

const HUMAN_PLAYER: Player = 'X';
const AI_PLAYER: Player = 'O';

export function TicTacToeGame() {
  const [gridSize, setGridSize] = useState(3);
  const [board, setBoard] = useState<BoardState>(Array(gridSize * gridSize).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>(HUMAN_PLAYER);
  const [gameMode, setGameMode] = useState<GameMode>('pvc');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  const { toast } = useToast();

  const { winner, line: winningLine } = useMemo(() => calculateWinner(board, gridSize), [board, gridSize]);
  const isDraw = useMemo(() => isBoardFull(board) && !winner, [board, winner]);
  const isGameOver = !!winner || isDraw;

  const resetGame = useCallback(() => {
    setBoard(Array(gridSize * gridSize).fill(null));
    setCurrentPlayer(HUMAN_PLAYER);
  }, [gridSize]);

  const handleGridSizeChange = useCallback((size: string) => {
    const newSize = parseInt(size, 10);
    setGridSize(newSize);
    // This will trigger a re-render and the useEffect below will reset the board
  }, []);

  useEffect(() => {
    setBoard(Array(gridSize * gridSize).fill(null));
    setCurrentPlayer(HUMAN_PLAYER);
  }, [gridSize]);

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

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);
    
    const newWinnerInfo = calculateWinner(newBoard, gridSize);
    if (!newWinnerInfo.winner && !isBoardFull(newBoard)) {
      const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
      setCurrentPlayer(nextPlayer);
      if (gameMode === 'pvc' && nextPlayer === AI_PLAYER) {
        // AI turn is triggered by useEffect
      }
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
            // Validate AI move
            if (board[move] !== null || move >= gridSize * gridSize) {
                // Fallback if AI gives an invalid move
                return availableSquares[Math.floor(Math.random() * availableSquares.length)];
            }
            return move;
          };

          const getRandomMove = () => {
            return availableSquares[Math.floor(Math.random() * availableSquares.length)];
          };

          let move: number;

          switch (difficulty) {
            case 'easy':
              move = getRandomMove();
              break;
            case 'medium':
              move = Math.random() < 0.5 ? await getPerfectMove() : getRandomMove();
              break;
            case 'hard':
              move = Math.random() < 0.9 ? await getPerfectMove() : getRandomMove();
              break;
            case 'impossible':
              move = await getPerfectMove();
              break;
            default:
              move = await getPerfectMove();
              break;
          }
          
          // Ensure move is valid before applying
          if (board[move] === null) {
            const newBoard = [...board];
            newBoard[move] = AI_PLAYER;
            
            setTimeout(() => {
              setBoard(newBoard);
              const newWinnerInfo = calculateWinner(newBoard, gridSize);
              if (!newWinnerInfo.winner && !isBoardFull(newBoard)) {
                setCurrentPlayer(HUMAN_PLAYER);
              }
              setIsAiThinking(false);
            }, 500);
          } else {
            // Handle invalid move from AI if it somehow got here
            setIsAiThinking(false);
          }

        } catch (error) {
          console.error("AI move failed:", error);
          toast({
              variant: "destructive",
              title: "AI Error",
              description: "The AI failed to make a move.",
          });
          setIsAiThinking(false);
        }
      };

      makeAiMove();
    }
  }, [currentPlayer, gameMode, isGameOver, board, difficulty, toast, gridSize]);
  
  const [gameHistory, setGameHistory] = useState<('win' | 'loss' | 'draw')[]>([]);
  useEffect(() => {
    if (isGameOver && gameMode === 'pvc') {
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
  }, [isGameOver, gameMode, winner, difficulty, toast, setDifficulty]);


  return (
    <Card className="w-full shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-headline font-bold tracking-wider text-primary">
          Tic-Tac-Toe
        </CardTitle>
        <GameStatus winner={winner} isDraw={isDraw} isAiThinking={isAiThinking} currentPlayer={currentPlayer} />
      </CardHeader>
      <CardContent className="flex justify-center">
        <GameBoard
          board={board}
          onSquareClick={handleSquareClick}
          winningLine={winningLine}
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
        />
      </CardFooter>
    </Card>
  );
}
