import { Router } from 'express';
import { verifyProduct } from '../controllers/verifyController.js';

const router = Router();

router.get('/:productId', verifyProduct);

export default router;
