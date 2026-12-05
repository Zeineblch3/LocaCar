import { Router } from 'express';
import { ReservationController } from '../controllers/reservation.controller.js';
import { authenticate } from '../middlewares/auth/auth.middleware.js';
import { authorize } from '../middlewares/authorize/role.middleware.js';

const router = Router();

router.get('/', authenticate, authorize(['CLIENT', 'ADMIN', 'AGENT']), ReservationController.getAll);
router.get('/:id', authenticate, authorize(['CLIENT', 'ADMIN', 'AGENT']), ReservationController.getById);
router.post('/', authenticate, authorize(['CLIENT']), ReservationController.create);
router.patch('/:id/cancel', authenticate, authorize(['CLIENT', 'ADMIN', 'AGENT']), ReservationController.cancel);
router.patch('/:id/confirm', authenticate, authorize(['ADMIN', 'AGENT']), ReservationController.confirm);
router.patch('/:id/complete', authenticate, authorize(['ADMIN', 'AGENT']), ReservationController.complete);

export default router;