import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../server.js';
import prisma from '../database/prisma.js';

const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL || 'admin@test.com';
const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD || 'admin_1';

describe('LocaCar API - Suite de tests d intégration', () => {
  let adminToken = '';
  let clientToken = '';
  let clientEmail = '';
  let createdAgencyId = null;
  let createdVehicleId = null;
  let createdCustomerId = null;
  let createdReservationId = null;

  beforeAll(async () => {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    clientEmail = `client_${suffix}@locacar.test`;

    // Connexion admin préalable pour les tests nécessitant le rôle ADMIN
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      });

    if (adminRes.status === 200) {
      adminToken = adminRes.body.token || adminRes.body.accessToken || adminRes.body.data?.token || '';
    }
  });

  afterAll(async () => {
    // Nettoyage optionnel des données créées pendant les tests pour garder la base propre
    try {
      if (createdReservationId) {
        await prisma.reservation.deleteMany({ where: { id: createdReservationId } });
      }
      if (createdVehicleId) {
        await prisma.vehicle.deleteMany({ where: { id: createdVehicleId } });
      }
      if (createdAgencyId) {
        await prisma.agency.deleteMany({ where: { id: createdAgencyId } });
      }
      if (createdCustomerId) {
        await prisma.customer.deleteMany({ where: { id: createdCustomerId } });
      }
      if (clientEmail) {
        await prisma.user.deleteMany({ where: { email: clientEmail } });
      }
    } catch {
      // Ignorer si certains modèles/noms diffèrent
    } finally {
      await prisma.$disconnect();
    }
  });

  // 1. Disponibilité de l'API
  it('1. Disponibilité de l API (Swagger / route accessible)', async () => {
    const res = await request(app).get('/api-docs/');
    expect([200, 301, 302]).toContain(res.status);
  });

  // 2. Inscription d'un client (avec anti mass-assignment sur le rôle)
  it('2. Inscription d un client avec données valides (201) et rôle CLIENT forcé', async () => {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Client Test',
        email: clientEmail,
        password: 'Password123!',
        firstName: 'Client',
        lastName: 'Test',
        phone: '22112233',
        driverLicense: `LIC-${suffix}`,
        role: 'ADMIN', // Tentative d'escalade de privilèges ignorée ou rejetée
      });

    expect(res.status).toBe(201);
    const user = res.body.user || res.body.data?.user || res.body.data || res.body;
    if (user?.role) {
      expect(user.role).toBe('CLIENT');
    }
    if (res.body.customer?.id || res.body.data?.customer?.id) {
      createdCustomerId = res.body.customer?.id || res.body.data?.customer?.id;
    }
  });

  // 3. Authentification
  it('3. Authentification : connexion réussie (200) et rejet mauvais mot de passe (401)', async () => {
    const okRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: clientEmail,
        password: 'Password123!',
      });

    expect(okRes.status).toBe(200);
    clientToken =
      okRes.body.token ||
      okRes.body.accessToken ||
      okRes.body.data?.token ||
      okRes.body.data?.accessToken ||
      '';
    expect(clientToken).toBeTruthy();

    const badRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: clientEmail,
        password: 'MauvaisPassword999!',
      });

    expect(badRes.status).toBe(401);
  });

  // 4. Accès autorisés et refusés selon les rôles
  it('4. Contrôle des rôles : refus CLIENT (403) et autorisation ADMIN (201) sur création agence', async () => {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const forbiddenRes = await request(app)
      .post('/api/agencies')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        name: `Agence Interdite ${suffix}`,
        address: '10 Rue de la Liberté',
        city: 'Sousse',
        phone: '73222333',
        email: `interdite_${suffix}@locacar.tn`,
      });

    expect(forbiddenRes.status).toBe(403);

    const allowedRes = await request(app)
      .post('/api/agencies')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: `Agence Sousse Test ${suffix}`,
        address: '10 Rue de la Liberté',
        city: 'Sousse',
        phone: '73222333',
        email: `sousse_${suffix}@locacar.tn`,
      });

    expect(allowedRes.status).toBe(201);
    createdAgencyId = allowedRes.body.id || allowedRes.body.data?.id;
    expect(createdAgencyId).toBeDefined();
  });

  // 5. Création et validation d'un véhicule
  it('5. Validation véhicule invalide (400) puis création véhicule valide (201)', async () => {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const invalidRes = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        brand: 'Toyota',
        // model manquant ou dailyPrice invalide
        dailyPrice: -50,
        agencyId: createdAgencyId,
      });

    expect(invalidRes.status).toBe(400);

    const validRes = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        brand: 'Toyota',
        model: 'Yaris',
        registration: `250-TN-${suffix.slice(-4)}`,
        category: 'COMPACT',
        dailyPrice: 80,
        year: 2024,
        agencyId: createdAgencyId,
      });

    expect(validRes.status).toBe(201);
    createdVehicleId = validRes.body.id || validRes.body.data?.id;
    expect(createdVehicleId).toBeDefined();
  });

  // 6. Création d'une réservation
  it('6. Création d une réservation valide (201)', async () => {
    // Récupération d'un customerId si non déjà stocké
    if (!createdCustomerId) {
      const customersRes = await request(app)
        .get('/api/customers')
        .set('Authorization', `Bearer ${adminToken}`);
      const list = customersRes.body.data || customersRes.body;
      if (Array.isArray(list) && list.length > 0) {
        createdCustomerId = list[list.length - 1].id;
      }
    }

    const res = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        vehicleId: createdVehicleId,
        customerId: createdCustomerId,
        startDate: '2027-05-10T10:00:00.000Z',
        endDate: '2027-05-15T10:00:00.000Z',
      });

    expect(res.status).toBe(201);
    createdReservationId = res.body.id || res.body.data?.id;
    expect(createdReservationId).toBeDefined();
  });

  // 7. Refus d'une réservation incompatible (chevauchement de dates)
  it('7. Refus d une réservation avec période chevauchante (409)', async () => {
    const res = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        vehicleId: createdVehicleId,
        customerId: createdCustomerId,
        startDate: '2027-05-12T10:00:00.000Z',
        endDate: '2027-05-18T10:00:00.000Z',
      });

    expect(res.status).toBe(409);
  });

  // 8. Annulation d'une réservation
  it('8. Annulation d une réservation existante (200)', async () => {
    const res = await request(app)
      .patch(`/api/reservations/${createdReservationId}/cancel`)
      .set('Authorization', `Bearer ${clientToken}`);

    expect(res.status).toBe(200);
    const updated = res.body.data || res.body;
    if (updated?.status) {
      expect(updated.status).toBe('CANCELLED');
    }
  });

  // 9. Réponses HTTP des cas d'erreur
  it('9. Vérification des codes HTTP d erreur (401 sans token, 404 ressource inexistante)', async () => {
    const unauthRes = await request(app).get('/api/reservations');
    expect(unauthRes.status).toBe(401);

    const notFoundRes = await request(app)
      .get('/api/vehicles/99999999')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(notFoundRes.status).toBe(404);
  });
});