import { Router } from 'express';
import {
  deleteProduct,
  getProductById,
  getProducts,
  registerProduct,
  updateProduct,
} from '../controllers/productController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', protect, authorize('Manufacturer'), registerProduct);
router.get('/', getProducts);
router.get('/:productId', getProductById);
router.put('/:productId', protect, authorize('Manufacturer', 'Distributor'), updateProduct);
router.delete('/:productId', protect, authorize('Manufacturer'), deleteProduct);

export default router;
