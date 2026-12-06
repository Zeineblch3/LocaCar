export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'LocaCar API',
    version: '1.0.0',
    description:
      'API REST de gestion de location de véhicules développée avec Node.js, Express, Prisma et MySQL. Elle gère l’authentification JWT, les agences, les véhicules, les clients et les réservations avec vérification de disponibilité, prévention des chevauchements de dates et transactions Prisma.'
  },
  servers: [
    {
      url: 'http://localhost:3000/api',
      description: 'Serveur local (préfixe /api)'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Envoyez le token d’accès dans l’en-tête HTTP : Authorization: Bearer <accessToken>'
      }
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          message: { type: 'string', example: 'Message d’erreur explicite' }
        }
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', example: 'Zeineb' },
          email: { type: 'string', format: 'email', example: 'zeineb@gmail.com' },
          password: { type: 'string', example: 'Password123!' }
        }
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'admin@test.com' },
          password: { type: 'string', example: 'admin_1' }
        }
      },
      AuthTokenResponse: {
        type: 'object',
        properties: {
          accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          user: {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 1 },
              email: { type: 'string', example: 'zeineb@gmail.com' },
              role: { type: 'string', enum: ['CLIENT', 'AGENT', 'ADMIN'], example: 'CLIENT' }
            }
          }
        }
      },
      AgencyInput: {
        type: 'object',
        required: ['name', 'address', 'city'],
        properties: {
          name: { type: 'string', example: 'Agence Tunis Carthage' },
          address: { type: 'string', example: '42 Avenue de la République' },
          city: { type: 'string', example: 'Tunis' },
          phone: { type: 'string', example: '71555666' },
          email: { type: 'string', format: 'email', example: 'carthage@locacar.tn' }
        }
      },
      VehicleInput: {
        type: 'object',
        required: ['brand', 'model', 'registration', 'category', 'year', 'dailyPrice', 'agencyId'],
        properties: {
          brand: { type: 'string', example: 'Toyota' },
          model: { type: 'string', example: 'Corolla' },
          registration: { type: 'string', example: '245-TN-8910' },
          category: { type: 'string', example: 'COMPACT' },
          year: { type: 'integer', example: 2024 },
          dailyPrice: { type: 'number', example: 85 },
          isAvailable: { type: 'boolean', example: true },
          agencyId: { type: 'integer', example: 1 }
        }
      },
      CustomerInput: {
        type: 'object',
        required: ['firstName', 'lastName', 'email', 'phone', 'driverLicense', 'userId'],
        properties: {
          firstName: { type: 'string', example: 'Sarra' },
          lastName: { type: 'string', example: 'Ben Ali' },
          email: { type: 'string', format: 'email', example: 'sarra.benali@gmail.com' },
          phone: { type: 'string', example: '22334455' },
          driverLicense: { type: 'string', example: 'PERMIS-2004' },
          userId: { type: 'integer', example: 2 }
        }
      },
      ReservationCreateInput: {
        type: 'object',
        required: ['vehicleId', 'startDate', 'endDate'],
        properties: {
          vehicleId: { type: 'integer', example: 1 },
          customerId: { type: 'integer', example: 2, description: 'Optionnel si déduit du profil utilisateur connecté' },
          startDate: { type: 'string', format: 'date-time', example: '2026-12-10T10:00:00.000Z' },
          endDate: { type: 'string', format: 'date-time', example: '2026-12-15T10:00:00.000Z' }
        }
      },
      ReservationResponse: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          vehicleId: { type: 'integer', example: 1 },
          customerId: { type: 'integer', example: 2 },
          startDate: { type: 'string', format: 'date-time', example: '2026-12-10T10:00:00.000Z' },
          endDate: { type: 'string', format: 'date-time', example: '2026-12-15T10:00:00.000Z' },
          status: {
            type: 'string',
            enum: ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'],
            example: 'PENDING'
          },
          totalPrice: { type: 'number', example: 425 }
        }
      }
    }
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Inscription d’un nouveau compte',
        description: 'Crée un compte utilisateur avec le rôle CLIENT forcé côté serveur.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' }
            }
          }
        },
        responses: {
          201: {
            description: 'Compte créé avec succès',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthTokenResponse' } } }
          },
          400: { description: 'Données invalides', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Email déjà enregistré', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Connexion utilisateur',
        description: 'Vérifie les identifiants, retourne un access token JWT (15m) et pose le refresh token en cookie HttpOnly.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Connexion réussie',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthTokenResponse' } } }
          },
          400: { description: 'Champs manquants ou mal formatés' },
          401: { description: 'Identifiants invalides' },
          429: { description: 'Trop de tentatives de connexion' }
        }
      }
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rafraîchir l’access token',
        description: 'Utilise le refresh token valide pour émettre un nouvel access token.',
        responses: {
          200: { description: 'Nouveau token généré' },
          401: { description: 'Refresh token absent, invalide ou expiré' }
        }
      }
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Déconnexion',
        description: 'Révoque le refresh token et supprime le cookie.',
        responses: {
          200: { description: 'Déconnexion effectuée' }
        }
      }
    },
    '/agencies': {
      get: {
        tags: ['Agencies'],
        summary: 'Lister les agences',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'city', in: 'query', required: false, schema: { type: 'string', example: 'Tunis' }, description: 'Filtrer par ville' }
        ],
        responses: {
          200: { description: 'Liste des agences' },
          401: { description: 'Non authentifié' }
        }
      },
      post: {
        tags: ['Agencies'],
        summary: 'Créer une agence',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AgencyInput' } } }
        },
        responses: {
          201: { description: 'Agence créée' },
          400: { description: 'Validation échouée' },
          403: { description: 'Rôle insuffisant' },
          409: { description: 'Conflit d’unicité' }
        }
      }
    },
    '/agencies/{id}': {
      get: {
        tags: ['Agencies'],
        summary: 'Récupérer une agence par ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: {
          200: { description: 'Détail de l’agence' },
          404: { description: 'Agence introuvable' }
        }
      },
      put: {
        tags: ['Agencies'],
        summary: 'Remplacer une agence',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AgencyInput' } } }
        },
        responses: { 200: { description: 'Agence mise à jour' }, 404: { description: 'Introuvable' } }
      },
      patch: {
        tags: ['Agencies'],
        summary: 'Modifier partiellement une agence',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: { 200: { description: 'Agence modifiée' }, 404: { description: 'Introuvable' } }
      },
      delete: {
        tags: ['Agencies'],
        summary: 'Supprimer une agence',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 2 } }],
        responses: { 204: { description: 'Agence supprimée' }, 404: { description: 'Introuvable' } }
      }
    },
    '/vehicles': {
      get: {
        tags: ['Vehicles'],
        summary: 'Lister et filtrer les véhicules',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', required: false, schema: { type: 'integer', example: 1 } },
          { name: 'limit', in: 'query', required: false, schema: { type: 'integer', example: 10 } },
          { name: 'brand', in: 'query', required: false, schema: { type: 'string', example: 'Toyota' } },
          { name: 'category', in: 'query', required: false, schema: { type: 'string', example: 'COMPACT' } },
          { name: 'agencyId', in: 'query', required: false, schema: { type: 'integer', example: 1 } },
          { name: 'available', in: 'query', required: false, schema: { type: 'boolean', example: true } }
        ],
        responses: { 200: { description: 'Liste paginée des véhicules' } }
      },
      post: {
        tags: ['Vehicles'],
        summary: 'Ajouter un véhicule',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/VehicleInput' } } }
        },
        responses: { 201: { description: 'Véhicule créé' }, 409: { description: 'Immatriculation déjà existante' } }
      }
    },
    '/vehicles/{id}': {
      get: {
        tags: ['Vehicles'],
        summary: 'Récupérer un véhicule par ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: { 200: { description: 'Véhicule trouvé' }, 404: { description: 'Introuvable' } }
      },
      put: {
        tags: ['Vehicles'],
        summary: 'Mettre à jour un véhicule',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/VehicleInput' } } }
        },
        responses: { 200: { description: 'Véhicule mis à jour' }, 404: { description: 'Introuvable' } }
      },
      patch: {
        tags: ['Vehicles'],
        summary: 'Modifier partiellement un véhicule',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: { 200: { description: 'Véhicule modifié' }, 404: { description: 'Introuvable' } }
      },
      delete: {
        tags: ['Vehicles'],
        summary: 'Supprimer un véhicule',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: { 204: { description: 'Véhicule supprimé' }, 404: { description: 'Introuvable' } }
      }
    },
    '/customers': {
      get: {
        tags: ['Customers'],
        summary: 'Lister les clients',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Liste des clients' }, 403: { description: 'Accès interdit' } }
      },
      post: {
        tags: ['Customers'],
        summary: 'Créer un profil client',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CustomerInput' } } }
        },
        responses: { 201: { description: 'Client créé' }, 409: { description: 'Email ou permis déjà utilisé' } }
      }
    },
    '/customers/{id}': {
      get: {
        tags: ['Customers'],
        summary: 'Récupérer un client par ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 2 } }],
        responses: { 200: { description: 'Détail client' }, 404: { description: 'Introuvable' } }
      },
      patch: {
        tags: ['Customers'],
        summary: 'Modifier un client',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 2 } }],
        responses: { 200: { description: 'Client mis à jour' }, 404: { description: 'Introuvable' } }
      },
      delete: {
        tags: ['Customers'],
        summary: 'Supprimer un client',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: { 204: { description: 'Client supprimé' }, 404: { description: 'Introuvable' } }
      }
    },
    '/reservations': {
      get: {
        tags: ['Reservations'],
        summary: 'Lister les réservations',
        description: 'Retourne les réservations (filtrables par client, véhicule ou statut).',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'customerId', in: 'query', required: false, schema: { type: 'integer', example: 2 } },
          { name: 'vehicleId', in: 'query', required: false, schema: { type: 'integer', example: 1 } },
          { name: 'status', in: 'query', required: false, schema: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] } }
        ],
        responses: {
          200: {
            description: 'Liste des réservations',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/ReservationResponse' } }
              }
            }
          },
          401: { description: 'Non authentifié' }
        }
      },
      post: {
        tags: ['Reservations'],
        summary: 'Créer une réservation',
        description: 'Vérifie la validité des dates, la disponibilité du véhicule et l’absence de chevauchement dans une transaction Prisma.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ReservationCreateInput' }
            }
          }
        },
        responses: {
          201: {
            description: 'Réservation créée',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ReservationResponse' } } }
          },
          400: { description: 'Dates invalides ou données incorrectes' },
          401: { description: 'Non authentifié' },
          404: { description: 'Véhicule ou client introuvable' },
          409: { description: 'Chevauchement de dates ou véhicule indisponible' }
        }
      }
    },
    '/reservations/{id}': {
      get: {
        tags: ['Reservations'],
        summary: 'Récupérer une réservation par ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: {
          200: {
            description: 'Détail de la réservation',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ReservationResponse' } } }
          },
          404: { description: 'Réservation introuvable' }
        }
      }
    },
    '/reservations/{id}/confirm': {
      patch: {
        tags: ['Reservations'],
        summary: 'Confirmer une réservation',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: {
          200: { description: 'Réservation confirmée' },
          400: { description: 'Transition de statut invalide' },
          403: { description: 'Accès interdit' },
          404: { description: 'Réservation introuvable' }
        }
      }
    },
    '/reservations/{id}/complete': {
      patch: {
        tags: ['Reservations'],
        summary: 'Clôturer / terminer une réservation',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: {
          200: { description: 'Réservation terminée' },
          400: { description: 'Transition de statut invalide' },
          403: { description: 'Accès interdit' },
          404: { description: 'Réservation introuvable' }
        }
      }
    },
    '/reservations/{id}/cancel': {
      patch: {
        tags: ['Reservations'],
        summary: 'Annuler une réservation',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: {
          200: { description: 'Réservation annulée' },
          400: { description: 'Transition de statut invalide' },
          403: { description: 'Accès interdit' },
          404: { description: 'Réservation introuvable' }
        }
      }
    },
    '/statistics/general': {
      get: {
        tags: ['Statistics'],
        summary: 'Statistiques générales de la plateforme',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Statistiques générales' },
          401: { description: 'Non authentifié' },
          403: { description: 'Accès réservé aux administrateurs' }
        }
      }
    },
    '/statistics/reservations': {
      get: {
        tags: ['Statistics'],
        summary: 'Statistiques des réservations par année',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'year',
            in: 'query',
            required: false,
            schema: { type: 'integer', example: 2026 }
          }
        ],
        responses: {
          200: { description: 'Statistiques annuelles des réservations' },
          401: { description: 'Non authentifié' },
          403: { description: 'Accès réservé aux administrateurs' }
        }
      }
    }
  }
};