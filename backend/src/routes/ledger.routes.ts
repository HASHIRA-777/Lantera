
import { Router } from 'express';
import { getOutstanding } from '../controllers/ledger.controller';

const router = Router();
router.get('/:retailerId', getOutstanding);

export default router;
