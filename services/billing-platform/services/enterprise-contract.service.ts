/**
 * Enterprise Billing Platform — enterprise contract service.
 */

import type { IBillingStore, IEnterpriseContractService } from "@/types/billing-platform";
import { BillingErrorCode, ContractStatus } from "@/types/billing-platform";

import {
  createServiceError,
  failure,
  generateEntityId,
  notFound,
  nowIso,
  success,
} from "../utils/billing.utils";

export function createEnterpriseContractService(store: IBillingStore): IEnterpriseContractService {
  return {
    async create(input) {
      const now = nowIso();
      const contract = await store.contracts.save({
        ...input,
        id: generateEntityId(),
        status: ContractStatus.DRAFT,
        createdAt: now,
        updatedAt: now,
      });
      return success(contract);
    },

    async activate(contractId) {
      const contract = await store.contracts.findById(contractId);
      if (!contract) return notFound("Contract", contractId);

      return success(
        await store.contracts.save({
          ...contract,
          status: ContractStatus.ACTIVE,
          signedAt: nowIso(),
          updatedAt: nowIso(),
        })
      );
    },

    async renew(contractId) {
      const contract = await store.contracts.findById(contractId);
      if (!contract) return notFound("Contract", contractId);

      if (contract.status === ContractStatus.EXPIRED) {
        return failure(createServiceError(BillingErrorCode.CONTRACT_EXPIRED, "Contract has expired"));
      }

      const end = new Date(contract.endDate);
      end.setFullYear(end.getFullYear() + 1);

      return success(
        await store.contracts.save({
          ...contract,
          status: ContractStatus.ACTIVE,
          endDate: end.toISOString(),
          renewalDate: nowIso(),
          updatedAt: nowIso(),
        })
      );
    },

    async terminate(contractId) {
      const contract = await store.contracts.findById(contractId);
      if (!contract) return notFound("Contract", contractId);

      return success(
        await store.contracts.save({
          ...contract,
          status: ContractStatus.TERMINATED,
          updatedAt: nowIso(),
        })
      );
    },

    async getById(contractId) {
      const contract = await store.contracts.findById(contractId);
      if (!contract) return notFound("Contract", contractId);
      return success(contract);
    },

    async list(query) {
      return success(await store.contracts.list(query));
    },
  };
}
