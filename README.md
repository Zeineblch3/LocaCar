# LocaCar API

API REST de gestion de location de véhicules développée avec **Node.js**, **Express**, **Prisma ORM**, **MySQL**, **Zod**, **Argon2** et **JWT**.  
Elle gère l'authentification, les agences, les véhicules, les clients et les réservations (avec contrôle de disponibilité, prévention des chevauchements de dates et transactions base de données).

## Prérequis

Avant de démarrer le projet, assurez-vous d'avoir installé :

* **Node.js** et **npm**
* **MySQL** 
* **Git**
* **Postman** pour importer la collection `postman/locacar-api.postman_collection.json`

## Installation et lancement

1. **Installer les dépendances :**
   `npm install`

2. **Lancer le serveur :**
   `node src/server.js`.

3. **Accéder à la documentation Swagger :**
   Ouvrez `http://localhost:3000/api-docs` une fois le serveur démarré.

## Configuration de la base de données

Le projet utilise **MySQL** via **Prisma ORM**. Dans le fichier `.env`:

PORT=3000

DATABASE_URL="mysql://root:@localhost:3306/locacar_db"

JWT_ACCESS_SECRET="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Mywicm9sZSI6IkNMSUVOVCIsImVtYWlsIjoiYWRtaW5AdGVzdC5jb20iLCJpYXQiOjE3OTUwMzUzMjgsImV4cCI6MTc5NTAzNjIyOH0.wrO3mrrgjcSyyYga-TGNcHmLBWcx50hFFpMjUJ8pym4"
JWT_REFRESH_SECRET="139feb931ee11471a49ce59a49388e088dc34bdb16750ff0653c92a3ad117a7e1c407bce56c1391521a2ee59cae0d41255a3fa3645b05310d9ee71024e581a1c"


## Commandes de migration Prisma

* **Générer le client Prisma :** `npx prisma generate`
* **Appliquer les migrations en développement :** `npx prisma migrate dev`
* **Appliquer les migrations en environnement de test / production :** `npx prisma migrate deploy`
* **Ouvrir Prisma Studio :** `npx prisma studio`

## Liste des routes et rôles autorisés

| Ressource | Méthode | Endpoint | Rôles autorisés / Accès | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Public | Inscription (rôle `CLIENT` forcé) |
| **Auth** | `POST` | `/api/auth/login` | Public | Connexion (Access Token + Refresh Cookie) |
| **Auth** | `POST` | `/api/auth/refresh` | Cookie Refresh Token | Renouvellement de l'Access Token |
| **Auth** | `POST` | `/api/auth/logout` | Authentifié / Cookie | Déconnexion et révocation du token |
| **Agencies** | `GET` | `/api/agencies` | Authentifié (`ADMIN`, `AGENT`, `CLIENT`) | Lister les agences |
| **Agencies** | `GET` | `/api/agencies/:id` | Authentifié | Détail d'une agence |
| **Agencies** | `POST` | `/api/agencies` | `ADMIN` | Créer une agence |
| **Agencies** | `PUT` | `/api/agencies/:id` | `ADMIN` | Remplacer une agence |
| **Agencies** | `PATCH` | `/api/agencies/:id` | `ADMIN` | Modifier partiellement une agence |
| **Agencies** | `DELETE` | `/api/agencies/:id` | `ADMIN` | Supprimer une agence |
| **Vehicles** | `GET` | `/api/vehicles` | Authentifié | Lister / filtrer / paginer les véhicules |
| **Vehicles** | `GET` | `/api/vehicles/:id` | Authentifié | Détail d'un véhicule |
| **Vehicles** | `POST` | `/api/vehicles` | `ADMIN`, `AGENT` | Ajouter un véhicule |
| **Vehicles** | `PUT` | `/api/vehicles/:id` | `ADMIN`, `AGENT` | Mettre à jour un véhicule |
| **Vehicles** | `PATCH` | `/api/vehicles/:id` | `ADMIN`, `AGENT` | Modifier partiellement un véhicule |
| **Vehicles** | `DELETE` | `/api/vehicles/:id` | `ADMIN` | Supprimer un véhicule |
| **Customers** | `GET` | `/api/customers` | `ADMIN`, `AGENT` | Lister les clients |
| **Customers** | `GET` | `/api/customers/:id` | `ADMIN`, `AGENT`, ou `CLIENT` propriétaire | Consulter un profil client |
| **Customers** | `POST` | `/api/customers` | Authentifié (`CLIENT`, `AGENT`, `ADMIN`) | Créer un profil client |
| **Customers** | `PATCH` | `/api/customers/:id` | `ADMIN`, `AGENT`, ou `CLIENT` propriétaire | Modifier un profil client |
| **Customers** | `DELETE` | `/api/customers/:id` | `ADMIN` | Supprimer un client |
| **Reservations** | `GET` | `/api/reservations` | Authentifié (filtré selon rôle / query) | Lister les réservations |
| **Reservations** | `GET` | `/api/reservations/:id` | `ADMIN`, `AGENT`, ou `CLIENT` propriétaire | Détail d'une réservation |
| **Reservations** | `POST` | `/api/reservations` | Authentifié (`CLIENT`, `AGENT`, `ADMIN`) | Créer une réservation |
| **Reservations** | `PATCH` | `/api/reservations/:id/confirm` | `ADMIN`, `AGENT` | Confirmer une réservation |
| **Reservations** | `PATCH` | `/api/reservations/:id/complete` | `ADMIN`, `AGENT` | Clôturer / terminer une réservation |
| **Reservations** | `PATCH` | `/api/reservations/:id/cancel` | `ADMIN`, `AGENT`, ou `CLIENT` propriétaire | Annuler une réservation |
| **Statistics** | `GET` | `/api/statistics` | `ADMIN`, `AGENT` | Indicateurs et statistiques globales |

## Codes HTTP utilisés

* **`200 OK`** : Requête réussie (lecture, mise à jour ou transition de statut).
* **`201 Created`** : Ressource créée avec succès (`POST`).
* **`204 No Content`** : Suppression effectuée avec succès (`DELETE`).
* **`400 Bad Request`** : Données invalides (validation Zod échouée, dates incohérentes ou transition de statut interdite).
* **`401 Unauthorized`** : Authentification manquante, token JWT invalide ou expiré.
* **`403 Forbidden`** : Utilisateur authentifié sans les droits ou rôles requis.
* **`404 Not Found`** : Ressource demandée introuvable.
* **`409 Conflict`** : Conflit métier ou d'unicité (doublon, véhicule indisponible ou chevauchement de dates).
* **`429 Too Many Requests`** : Limite de requêtes dépassée (rate limiting).
* **`500 Internal Server Error`** : Erreur interne inattendue gérée par le middleware global d'erreurs.

## Règle de chevauchement des réservations

Lors de la création d'une réservation pour un véhicule donné sur la période `[startDate, endDate]` :

1. **Validation des dates :** `startDate` et `endDate` doivent être valides et `endDate` doit être strictement supérieure à `startDate`.
2. **Disponibilité du véhicule :** le véhicule doit exister et être disponible (`isAvailable = true`).
3. **Détection de chevauchement :** deux intervalles `[startA, endA]` et `[startB, endB]` se chevauchent si et seulement si `startA < endB` **et** `endA > startB`. On vérifie s'il existe une réservation active (hors `CANCELLED`) sur le même `vehicleId` telle que `existing.startDate < newEndDate` **et** `existing.endDate > newStartDate`.
4. **Résultat en cas de conflit :** en cas de chevauchement ou d'indisponibilité, la création est refusée avec le code **`409 Conflict`**.

## Stratégie de gestion des transactions

Les opérations critiques combinant plusieurs vérifications et écritures (création de réservation et transitions de statut) sont exécutées via une **transaction interactive Prisma (`prisma.$transaction(async (tx) => { ... })`)** :

* **Atomicité :** toutes les lectures de contrôle et écritures en base s'exécutent dans le même contexte transactionnel `tx`.
* **Annulation automatique (rollback) :** si une règle métier échoue (par exemple un `409 Conflict` sur chevauchement) ou si une erreur base de données survient, la transaction est annulée sans laisser d'état partiel.
* **Normalisation des erreurs :** les erreurs métier et codes Prisma (`P2002` -> `409`, `P2025` -> `404`) sont pris en charge par le middleware global `errorHandler`.

## Commandes d'exécution des tests

* **Tests manuels :** importer `postman/locacar-api.postman_collection.json` dans Postman ou consulter `http://localhost:3000/api-docs`.
* **Tests automatisés avec Vitest :** `npx vitest run`