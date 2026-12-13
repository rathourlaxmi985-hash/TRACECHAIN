import { Router } from 'express';
import { getAllHistory, getProductHistory } from '../controllers/historyController.js';

const router = Router();

// Strictly read-only endpoints; historical records cannot be modified or deleted
router.get('/', getAllHistory);
router.get('/:productId', getProductHistory);

export default router;
