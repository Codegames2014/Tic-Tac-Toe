"use client";

import { Coins, Gem } from 'lucide-react';

type CurrencyDisplayProps = {
  coins: number;
  diamonds: number;
};

export function CurrencyDisplay({ coins, diamonds }: CurrencyDisplayProps) {
  return (
    <div className="flex justify-center gap-6 text-lg">
      <div className="flex items-center gap-2">
        <Coins className="w-6 h-6 text-yellow-500" />
        <span className="font-bold">{coins}</span>
      </div>
      <div className="flex items-center gap-2">
        <Gem className="w-6 h-6 text-sky-500" />
        <span className="font-bold">{diamonds}</span>
      </div>
    </div>
  );
}
