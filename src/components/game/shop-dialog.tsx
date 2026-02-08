"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Coins, Gem } from 'lucide-react';

export type DiamondPackage = {
  diamonds: number;
  cost: number;
};

type ShopDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  packages: DiamondPackage[];
  onBuy: (pkg: DiamondPackage) => void;
  currentCoins: number;
};

export function ShopDialog({ isOpen, onOpenChange, packages, onBuy, currentCoins }: ShopDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Diamond Shop</DialogTitle>
          <DialogDescription>
            Exchange your coins for shiny diamonds!
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          {packages.map((pkg) => (
            <div key={pkg.diamonds} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
              <div className="flex items-center gap-2">
                <Gem className="w-5 h-5 text-sky-500" />
                <span className="font-bold">{pkg.diamonds} Diamonds</span>
              </div>
              <Button onClick={() => onBuy(pkg)} disabled={currentCoins < pkg.cost}>
                <Coins className="w-4 h-4 mr-2" />
                {pkg.cost}
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
