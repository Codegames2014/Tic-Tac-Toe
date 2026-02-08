import type { BoardState, Player } from '@/lib/types';

export function calculateWinner(squares: BoardState, size: number): { winner: Player | null; line: number[] } {
  const lines = [];

  // Rows
  for (let i = 0; i < size; i++) {
    const row = [];
    for (let j = 0; j < size; j++) {
      row.push(i * size + j);
    }
    lines.push(row);
  }

  // Columns
  for (let i = 0; i < size; i++) {
    const col = [];
    for (let j = 0; j < size; j++) {
      col.push(i + j * size);
    }
    lines.push(col);
  }

  // Diagonals
  const diag1 = [];
  const diag2 = [];
  for (let i = 0; i < size; i++) {
    diag1.push(i * (size + 1));
    diag2.push((i + 1) * (size - 1));
  }
  lines.push(diag1);
  lines.push(diag2);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const firstSquare = squares[line[0]];
    if (firstSquare) {
      let allSame = true;
      for (let j = 1; j < line.length; j++) {
        if (squares[line[j]] !== firstSquare) {
          allSame = false;
          break;
        }
      }
      if (allSame) {
        return { winner: firstSquare, line };
      }
    }
  }

  return { winner: null, line: [] };
}

export function isBoardFull(squares: BoardState): boolean {
  return squares.every(square => square !== null);
}
