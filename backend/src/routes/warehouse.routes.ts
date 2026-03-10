import { Router } from 'express';
import { pickProduct } from '../controllers/warehouse.controller';

const router = Router();

router.post('/pick', pickProduct);

export default router;