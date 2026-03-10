import { Router } from 'express';
import { getQueue } from '../controllers/distributor.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRole } from '../middleware/role.middleware';

const router = Router();

console.log("Distributor routes loaded");

router.get('/queue', getQueue);

export default router;