import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as argon2 from 'argon2';
import { PrismaClient, Role } from '../src/generated/prisma/client.js';

async function main() {

  // ==========================================
  // 1. Connexion à PostgreSQL
  // ==========================================

  const connectionString = process.env.DATABASE_URL;
  const secret = process.env.SEED_PASSWORD;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed réservé au développement');
  }

  if (!connectionString || !secret) {
    throw new Error('Définis DATABASE_URL et SEED_PASSWORD');
  }

  const adapter = new PrismaPg({
    connectionString,
  });

  const prisma = new PrismaClient({
    adapter,
  });

  try {

    // ==========================================
    // 2. Préparation des utilisateurs
    // ==========================================

    const comptes = [
      {
        nom: 'Sara Alami',
        email: 'admin@solive.test',
        role: Role.ADMIN,
      },
      {
        nom: 'Yassine Amrani',
        email: 'conducteur@solive.test',
        role: Role.CONDUCTEUR,
      },
      {
        nom: 'Omar Idrissi',
        email: 'chef1@solive.test',
        role: Role.CHEF_CHANTIER,
      },
      {
        nom: 'Nadia Alaoui',
        email: 'chef2@solive.test',
        role: Role.CHEF_CHANTIER,
      },
    ];

    // ==========================================
    // 3. Hachage des mots de passe avec Argon2
    // ==========================================

    const users = await Promise.all(
      comptes.map(async (user) => ({
        ...user,
        passwordHash: await argon2.hash(secret, {
          type: argon2.argon2id,
        }),
      })),
    );

    // ==========================================
    // 4. Transaction Prisma
    // ==========================================

    await prisma.$transaction(async (tx) => {

      // Création des utilisateurs

      await tx.user.createMany({
        data: users,
        skipDuplicates: true,
      });

      // Réinitialisation optionnelle des anciens
      // mots de passe bcrypt des comptes de test

      if (process.env.SEED_RESET_BCRYPT === 'true') {
        for (const { email, role, passwordHash } of users) {
          await tx.user.updateMany({
            where: {
              email,
              role,
              OR: ['$2a$', '$2b$', '$2y$'].map((prefix) => ({
                passwordHash: {
                  startsWith: prefix,
                },
              })),
            },
            data: {
              passwordHash,
            },
          });
        }
      }

      // ==========================================
      // 5. Récupération des identifiants
      // ==========================================

      async function userId(email: string, role: Role) {
        const user = await tx.user.findUniqueOrThrow({
          where: {
            email,
          },
        });

        if (user.role !== role) {
          throw new Error('Rôle incompatible pour ' + email);
        }

        return user.id;
      }

      const conducteurId = await userId(
        'conducteur@solive.test',
        Role.CONDUCTEUR,
      );

      const chef1 = await userId(
        'chef1@solive.test',
        Role.CHEF_CHANTIER,
      );

      const chef2 = await userId(
        'chef2@solive.test',
        Role.CHEF_CHANTIER,
      );

      // ==========================================
      // 6. Préparation des chantiers
      // ==========================================

      const chantiers = [
        {
          code: 'SOL-001',
          nom: 'Résidence Atlas',
          adresse: 'Benguerir',
          chefId: chef1,
          conducteurId,
          statut: 'EN_COURS',
          dateDebut: new Date('2026-09-01'),
          dateFin: new Date('2027-04-30'),
        },
        {
          code: 'SOL-002',
          nom: 'École Al Massira',
          adresse: 'Youssoufia',
          chefId: chef2,
          conducteurId,
          statut: 'EN_COURS',
          dateDebut: new Date('2026-10-01'),
          dateFin: new Date('2027-06-30'),
        },
        {
          code: 'SOL-003',
          nom: 'Centre sportif',
          adresse: 'Marrakech',
          chefId: chef1,
          conducteurId,
          statut: 'TERMINE',
          dateDebut: new Date('2026-01-05'),
          dateFin: new Date('2026-11-30'),
        },
      ] as const;

      // ==========================================
      // 7. Création des chantiers
      // ==========================================

    //   for (const chantier of chantiers) {

    //     const { id: chantierId, chefId } =
    //       await tx.chantier.upsert({
    //         where: {
    //           code: chantier.code,
    //         },
    //         create: chantier,
    //         update: {},
    //       });

    //     if (chefId !== chantier.chefId) {
    //       throw new Error(
    //         'Affectation modifiée pour ' + chantier.code,
    //       );
    //     }

    //     const atlas = chantier.code === 'SOL-001';
    //     const termine = chantier.statut === 'TERMINE';

    //     // ==========================================
    //     // 8. Création des lots techniques
    //     // ==========================================

    //     const lots = [
    //       {
    //         nom: 'Terrassement',
    //         budgetPrevu: 85000,
    //         avancement: 100,
    //       },
    //       {
    //         nom: 'Gros œuvre',
    //         budgetPrevu: 320000,
    //         avancement: termine ? 100 : atlas ? 80 : 40,
    //       },
    //       {
    //         nom: 'Électricité',
    //         budgetPrevu: 75000,
    //         avancement: termine ? 100 : atlas ? 40 : 0,
    //       },
    //       {
    //         nom: 'Plomberie',
    //         budgetPrevu: 60000,
    //         avancement: termine ? 100 : atlas ? 20 : 0,
    //       },
    //     ];

    //     await tx.lotTechnique.createMany({
    //       data: lots.map((lot) => ({
    //         ...lot,
    //         chantierId,
    //       })),
    //       skipDuplicates: true,
    //     });

    //     // ==========================================
    //     // 9. Création des rapports journaliers
    //     // ==========================================

    //     if (!termine) {

    //       const avancement =
    //         lots.reduce(
    //           (total, lot) => total + lot.avancement,
    //           0,
    //         ) / lots.length;

    //       await tx.rapportJournalier.createMany({
    //         data: [
    //           {
    //             chantierId,
    //             auteurId: chefId,
    //             date: new Date('2026-12-21'),
    //             meteo: atlas ? 'Ensoleillé' : 'Nuageux',
    //             effectif: atlas ? 22 : 14,
    //             commentaire: atlas
    //               ? 'Pose des gaines électriques.'
    //               : 'Coulage des poteaux.',
    //             avancement,
    //           },
    //         ],
    //         skipDuplicates: true,
    //       });
    //     }

    //     // ==========================================
    //     // 10. Création des non-conformités
    //     // ==========================================

    //     await tx.nonConformite.createMany({
    //       data: [
    //         {
    //           code: 'NC-' + chantier.code,

    //           chantierId,

    //           auteurId: chefId,

    //           description: termine
    //             ? 'Marquage au sol incomplet'
    //             : atlas
    //               ? 'Garde-corps absent au premier étage'
    //               : 'Balisage incomplet des fouilles',

    //           gravite: termine
    //             ? 'FAIBLE'
    //             : atlas
    //               ? 'CRITIQUE'
    //               : 'MOYENNE',

    //           etat: termine
    //             ? 'CLOTUREE'
    //             : atlas
    //               ? 'OUVERTE'
    //               : 'EN_CORRECTION',

    //           clotureParId: termine
    //             ? conducteurId
    //             : null,

    //           commentaireCloture: termine
    //             ? 'Marquage refait et vérifié sur place.'
    //             : null,
    //         },
    //       ],
    //       skipDuplicates: true,
    //     });
    //   }
    });

    console.log('Seed Solive terminé avec succès.');

  } finally {
    await prisma.$disconnect();
  }
}

// ==========================================
// 11. Exécution du seeder
// ==========================================

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});