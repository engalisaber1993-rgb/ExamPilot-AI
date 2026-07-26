/**
 * Enterprise Billing Platform — wallet engine.
 */

import type { IWalletEngine, Wallet } from "@/types/billing-platform";

export function createWalletEngine(): IWalletEngine {
  return {
    computeAvailableBalance(wallet: Wallet): number {
      return Math.max(0, wallet.balance.amount - wallet.heldBalance.amount);
    },

    canDebit(wallet: Wallet, amount: number): boolean {
      return this.computeAvailableBalance(wallet) >= amount;
    },
  };
}
