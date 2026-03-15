/**
 * Tenant isolation utilities
 * Helper functions to ensure all queries are scoped to distributorId
 */

/**
 * Create a where clause that includes distributorId filter
 */
export const withTenantFilter = <T extends { distributorId: string }>(
  distributorId: string,
  additionalWhere?: Omit<T, "distributorId">
): T & { distributorId: string } => {
  return {
    ...(additionalWhere as any),
    distributorId
  } as T & { distributorId: string };
};

/**
 * Ensure a record belongs to the specified distributor
 */
export const assertTenantAccess = <T extends { distributorId: string }>(
  record: T | null,
  distributorId: string,
  resourceName: string = "Resource"
): T => {
  if (!record) {
    throw new Error(`${resourceName} not found`);
  }

  if (record.distributorId !== distributorId) {
    throw new Error(
      `Access denied: ${resourceName} does not belong to your distributor`
    );
  }

  return record;
};

/**
 * Create Prisma where clause with tenant filter
 */
export const tenantWhere = (distributorId: string) => ({
  distributorId
});

/**
 * Validate related entity tenant consistency
 */
export const validateTenantConsistency = (
  distributorId: string,
  relatedDistributorId: string | undefined,
  relationName: string
): void => {
  if (relatedDistributorId && relatedDistributorId !== distributorId) {
    throw new Error(
      `Tenant mismatch: ${relationName} belongs to a different distributor`
    );
  }
};