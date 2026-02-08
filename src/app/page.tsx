import { TicTacToeGame } from '@/components/game/tic-tac-toe';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background font-body">
      <div className="w-full max-w-md">
        <TicTacToeGame />
      </div>
    </main>
  );
}
