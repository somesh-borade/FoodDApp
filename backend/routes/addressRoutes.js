import { Router } from 'express';
import {
  createAddress,
  deleteAddress,
  getAddresses,
  updateAddress,
} from '../controllers/addressController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { validateAddress } from '../utils/addressValidation.js';

const router = Router();

router.use(requireAuth);
router.get('/', getAddresses);
router.post('/', validateRequest(validateAddress), createAddress);
router.patch('/:addressId', validateRequest(validateAddress), updateAddress);
router.delete('/:addressId', deleteAddress);

export default router;
