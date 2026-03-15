import { prisma } from "./prisma";

/**
 * Tenant-aware query helpers
 */

export const tenantDb = (distributorId: string) => {

  if (!distributorId) {
    throw new Error("Tenant distributorId missing");
  }

  return {

    orders: {

      findMany: async (args: any = {}) => {

        const where = {
          distributorId,
          ...(args.where || {})
        };

        return prisma.order.findMany({
          ...args,
          where
        });

      },

      create: async (data: any) => {

        return prisma.order.create({
          data: {
            distributorId,
            ...data
          }
        });

      }

    },

    retailers: {

      findMany: async (args: any = {}) => {

        const where = {
          distributorId,
          ...(args.where || {})
        };

        return prisma.retailer.findMany({
          ...args,
          where
        });

      }

    },

    batches: {

      findMany: async (args: any = {}) => {

        const where = {
          distributorId,
          ...(args.where || {})
        };

        return prisma.dispatchBatch.findMany({
          ...args,
          where
        });

      }

    }

  };

};