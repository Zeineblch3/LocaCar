import { Router } from 'express';
import { ReservationController } from '../controllers/reservation.controller.js';
import { authenticate } from '../middlewares/auth/auth.middleware.js';
import { authorize } from '../middlewares/authorize/role.middleware.js';
import { validate } from '../middlewares/validate/validate.middleware.js';
import {
  reservationSchema,
  reservationIdParamSchema
} from '../validators/reservation.validator.js';

const router = Router();

router.get(
  '/',
  authenticate,
  authorize(['CLIENT', 'ADMIN', 'AGENT']),
  validate(reservationSchema),
  ReservationController.getAll
);

router.get(
  '/:id',
  authenticate,
  authorize(['CLIENT', 'ADMIN', 'AGENT']),
  validate(reservationIdParamSchema),
  ReservationController.getById
);

router.post(
  '/',
  authenticate,
  authorize(['CLIENT']),
  validate(reservationSchema),
  ReservationController.create
);

router.patch(
  '/:id/cancel',
  authenticate,
  authorize(['CLIENT', 'ADMIN', 'AGENT']),
  validate(reservationIdParamSchema),
  ReservationController.cancel
);

router.patch(
  '/:id/confirm',
  authenticate,
  authorize(['ADMIN', 'AGENT']),
  validate(reservationIdParamSchema),
  ReservationController.confirm
);

router.patch(
  '/:id/complete',
  authenticate,
  authorize(['ADMIN', 'AGENT']),
  validate(reservationIdParamSchema),
  ReservationController.complete
);

export default router;