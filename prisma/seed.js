// Uso: npm run db:seed  (o npx prisma db seed)
// Solo contra una base local: el seed crea pacientes ficticios. Ver scripts/localDbGuard.js.
import 'dotenv/config';
import { assertLocalDatabase } from '../scripts/localDbGuard.js';

try {
    assertLocalDatabase('El seed');
} catch (error) {
    console.error(error.message);
    process.exit(1);
}

const { default: prisma } = await import('../DB/prismaClient.js');
const { seed } = await import('./seedData.js');

try {
    const total = await seed(prisma, {
        dev: {
            usuario: process.env.SEED_DEV_USUARIO,
            correo: process.env.SEED_DEV_CORREO,
            password: process.env.SEED_DEV_PASSWORD
        }
    });
    console.log('Seed completado:', total);
} catch (error) {
    console.error('Error al ejecutar el seed:', error.message);
    process.exitCode = 1;
} finally {
    await prisma.$disconnect();
}
