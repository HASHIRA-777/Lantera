import { Router } from 'express';
import { generatePicklist } from '../controllers/picklist.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRole } from '../middleware/role.middleware';

const router = Router();

router.get('/', authenticate, authorizeRole('DISTRIBUTOR'), generatePicklist);

router.post('/generate/:batchId', generatePicklist);

export default router;