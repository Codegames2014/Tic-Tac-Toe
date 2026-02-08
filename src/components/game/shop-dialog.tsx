"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Coins, Gem, BrainCircuit, Undo2 } from 'lucide-react';
import { Separator } from "@/components/ui/separator";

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
  onUseHint: () => void;
  onUseUndo: () => void;
  currentDiamonds: number;
  hintCost: number;
  undoCost: number;
  undoPossible: boolean;
};

export function ShopDialog({ 
  isOpen, 
  onOpenChange, 
  packages, 
  onBuy, 
  currentCoins,
  onUseHint,
  onUseUndo,
  currentDiamonds,
  hintCost,
  undoCost,
  undoPossible,
}: ShopDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Shop</DialogTitle>
          <DialogDescription>
            Exchange coins for diamonds or use diamonds for power-ups.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 pt-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-muted-foreground">Buy Diamonds</p>
            {packages.map((pkg) => (
              <div key={pkg.diamonds} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                <div className="flex items-center gap-2">
                  <Gem className="w-5 h-5 text-sky-500" />
                  <span className="font-bold">{pkg.diamonds} Diamonds</span>
                </div>
                <Button size="sm" onClick={() => onBuy(pkg)} disabled={currentCoins < pkg.cost}>
                  <Coins className="w-4 h-4 mr-2" />
                  {pkg.cost}
                </Button>
              </div>
            ))}
          </div>

          <Separator />
          
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-muted-foreground">Power-ups</p>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-primary" />
                <span className="font-bold">Get a Hint</span>
              </div>
              <Button size="sm" onClick={onUseHint} disabled={currentDiamonds < hintCost}>
                <Gem className="w-4 h-4 mr-2" />
                {hintCost}
              </Button>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
              <div className="flex items-center gap-2">
                <Undo2 className="w-5 h-5 text-primary" />
                <span className="font-bold">Undo Move</span>
              </div>
              <Button size="sm" onClick={onUseUndo} disabled={currentDiamonds < undoCost || !undoPossible}>
                <Gem className="w-4 h-4 mr-2" />
                {undoCost}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
