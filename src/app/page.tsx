import { TicTacToeGame } from '@/components/game/tic-tac-toe';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const backgroundImage = PlaceHolderImages.find(img => img.id === 'background');

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-4 font-body">
      {backgroundImage && (
        <Image
          src={backgroundImage.imageUrl}
          alt={backgroundImage.description}
          fill
          priority
          className="object-cover -z-10 brightness-75"
          data-ai-hint={backgroundImage.imageHint}
        />
      )}
      <div className="w-full max-w-md">
        <TicTacToeGame />
      </div>
    </main>
  );
}
