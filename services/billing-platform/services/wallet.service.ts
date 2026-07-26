/**
 * Enterprise Billing Platform — wallet service.
 */

import type { IBillingStore, IWalletEngine, IWalletService, Money, Wallet, WalletTransaction } from "@/types/billing-platform";
import { BillingErrorCode, WalletTransactionType, type BillingServiceResult } from "@/types/billing-platform";

import { createWallet } from "../factory/billing.factory";
import {
  createMoney,
  createServiceError,
  failure,
  generateEntityId,
  notFound,
  nowIso,
  success,
} from "../utils/billing.utils";

type WalletServiceDeps = {
  store: IBillingStore;
  engine: IWalletEngine;
};

export function createWalletService(deps: WalletServiceDeps): IWalletService {
  const { store, engine } = deps;

  async function getWallet(customerId: string) {
    let wallet = await store.wallets.findByCustomerId(customerId);
    if (!wallet) {
      wallet = await store.wallets.save(createWallet(customerId));
    }
    return wallet;
  }

  async function recordTransaction(
    customerId: string,
    type: WalletTransactionType,
    amount: Money,
    description: string,
    adjustBalance: (wallet: Wallet) => Wallet
  ): Promise<BillingServiceResult<WalletTransaction>> {
    const wallet = await getWallet(customerId);

    if (type === WalletTransactionType.DEBIT && !engine.canDebit(wallet, amount.amount)) {
      return failure(createServiceError(BillingErrorCode.INSUFFICIENT_BALANCE, "Insufficient wallet balance"));
    }

    const updated = adjustBalance(wallet);
    updated.availableBalance = createMoney(engine.computeAvailableBalance(updated), amount.currency);
    updated.updatedAt = nowIso();

    const savedWallet = await store.wallets.save(updated);
    const tx = await store.wallets.saveTransaction({
      id: generateEntityId(),
      walletId: savedWallet.id,
      customerId,
      type,
      amount,
      balanceAfter: savedWallet.balance,
      description,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });

    return success(tx);
  }

  return {
    async getOrCreate(customerId) {
      return success(await getWallet(customerId));
    },

    async credit(customerId, amount, description) {
      return recordTransaction(customerId, WalletTransactionType.CREDIT, amount, description, (w) => ({
        ...w,
        balance: createMoney(w.balance.amount + amount.amount, amount.currency),
      }));
    },

    async debit(customerId, amount, description) {
      return recordTransaction(customerId, WalletTransactionType.DEBIT, amount, description, (w) => ({
        ...w,
        balance: createMoney(w.balance.amount - amount.amount, amount.currency),
      }));
    },

    async hold(customerId, amount, description) {
      return recordTransaction(customerId, WalletTransactionType.HOLD, amount, description, (w) => ({
        ...w,
        heldBalance: createMoney(w.heldBalance.amount + amount.amount, amount.currency),
      }));
    },

    async release(customerId, amount, description) {
      return recordTransaction(customerId, WalletTransactionType.RELEASE, amount, description, (w) => ({
        ...w,
        heldBalance: createMoney(Math.max(0, w.heldBalance.amount - amount.amount), amount.currency),
      }));
    },

    async listTransactions(query) {
      const wallet = await store.wallets.findById(query.walletId);
      if (!wallet) return notFound("Wallet", query.walletId);
      return success(await store.wallets.listTransactions(query));
    },
  };
}
