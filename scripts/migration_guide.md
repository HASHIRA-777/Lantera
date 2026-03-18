# Multi-Tenant Migration Guide

## Prerequisites

1. Fix Node.js compatibility issue (see `FIX_NODEJS.md` in project root)
2. Backup existing database
3. Review schema changes in `prisma/schema.prisma`

## Migration Steps

### Step 1: Validate Schema

```bash
cd backend
npx prisma validate
```

### Step 2: Generate Migration

```bash
npx prisma migrate dev --name add_multi_tenant_support
```

**Note:** This will fail if you have existing data because `distributorId` is required but existing records don't have it.

### Step 3: Handle Existing Data (if any)

If you have existing data, you need to:

1. **Create a default distributor:**
   ```sql
   INSERT INTO "Distributor" (id, name, "createdAt") 
   VALUES ('default-distributor-id', 'Default Distributor', datetime('now'));
   ```

2. **Update all existing records** (run before making distributorId NOT NULL):
   ```sql
   UPDATE "User" SET "distributorId" = 'default-distributor-id' WHERE "distributorId" IS NULL;
   UPDATE "Retailer" SET "distributorId" = 'default-distributor-id' WHERE "distributorId" IS NULL;
   UPDATE "Product" SET "distributorId" = 'default-distributor-id' WHERE "distributorId" IS NULL;
   -- ... repeat for all tenant-scoped tables
   ```

3. **Then run migration** to make distributorId NOT NULL

### Step 4: Generate Prisma Client

```bash
npx prisma generate
```

### Step 5: Update Seed Script

Update `prisma/seed.ts` to include distributor records and set distributorId on all seeded data.

### Step 6: Test Migration

```bash
npm run seed
```

## Next Steps (After Migration)

1. **Update Authentication:**
   - Modify JWT token generation to include `distributorId`
   - Update `auth.middleware.ts` to extract `distributorId`

2. **Add Tenant Middleware:**
   - Use `tenant.middleware.ts` on all protected routes
   - Ensure `distributorId` is available in request context

3. **Update Controllers:**
   - Add `distributorId` filter to all queries
   - Use `tenant.utils.ts` helpers for tenant isolation

4. **Update Services:**
   - Ensure all database queries include `distributorId` filter
   - Validate tenant access for all operations

## Rollback Plan

If migration fails:

1. Restore database backup
2. Review error messages
3. Fix schema issues
4. Retry migration

## Verification

After migration, verify:

- [ ] Distributor table exists
- [ ] All tenant-scoped tables have `distributorId` column
- [ ] All indexes are created
- [ ] Foreign key constraints are in place
- [ ] Prisma client generates without errors
- [ ] Seed script runs successfully
