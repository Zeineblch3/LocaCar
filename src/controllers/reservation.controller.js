import prisma from '../database/prisma.js';
import { ReservationService } from '../services/reservation.service.js';

export const ReservationController = {
  async getAll(req, res, next) {
    try {
      const reservations = await ReservationService.getAllReservations(req.query, req.user);
      res.status(200).json(reservations);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const reservation = await ReservationService.getReservationById(req.params.id, req.user);
      res.status(200).json(reservation);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const customer = await prisma.customer.findUnique({ where: { userId: req.user.id } });
      if (!customer) return res.status(403).json({ error: 'Profil client requis' });

      const reservation = await ReservationService.createReservation(customer.id, req.body);
      res.status(201).json(reservation);
    } catch (err) {
      next(err);
    }
  },

  async cancel(req, res, next) {
    try {
      const updated = await ReservationService.cancelReservation(req.params.id, req.user.id, req.user.role);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  },

  async confirm(req, res, next) {
    try {
      const updated = await ReservationService.confirmReservation(req.params.id);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  },

  async complete(req, res, next) {
    try {
      const updated = await ReservationService.completeReservation(req.params.id);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  }
};