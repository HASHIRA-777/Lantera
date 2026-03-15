import { prisma } from "./prisma";

/**
 * Tenant-aware query helpers
 */

export const tenantDb = (distributorId: string) => {

  return {

    orders: {
      findMany: (args: any = {}) =>
        prisma.order.findMany({
          ...args,
          where: {
            distributorId,
            ...(args.where || {})
          }
        }),

      create: (data: any) =>
        prisma.order.create({
          data: {
            distributorId,
            ...data
          }
        })
    },

    retailers: {
      findMany: (args: any = {}) =>
        prisma.retailer.findMany({
          ...args,
          where: {
            distributorId,
            ...(args.where || {})
          }
        })
    },

    batches: {
      findMany: (args: any = {}) =>
        prisma.dispatchBatch.findMany({
          ...args,
          where: {
            distributorId,
            ...(args.where || {})
          }
        })
    }

  };

};