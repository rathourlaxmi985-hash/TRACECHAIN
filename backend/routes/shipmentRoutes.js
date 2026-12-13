import { Router } from 'express';
import {
  createShipment,
  getAllShipments,
  getShipmentsByProductId,
  updateShipment,
} from '../controllers/shipmentController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, authorize('Manufacturer', 'Distributor'), createShipment);
router.get('/', getAllShipments);
router.get('/:productId', getShipmentsByProductId);
router.put('/:id', protect, authorize('Manufacturer', 'Distributor'), updateShipment);

export default router;
