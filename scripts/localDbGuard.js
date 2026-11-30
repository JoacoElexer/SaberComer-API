// Protección para comandos que borran o reemplazan datos (reset, seed):
// solo se ejecutan si DATABASE_URL apunta a una base local, para no tocar
// nunca la base de producción en Aiven por error.
//
// Uso como script:   node scripts/localDbGuard.js
// Uso como módulo:   import { assertLocalDatabase } from '../scripts/localDbGuard.js'
//
// Para una excepción consciente (por ejemplo, crear la cuenta dev inicial en
// producción), se puede definir ALLOW_REMOTE_DB=true solo para ese comando.
import 'dotenv/config';
import { pathToFileURL } from 'node:url';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', 'host.docker.internal']);

export function isLocalDatabaseUrl(url) {
    try {
        return LOCAL_HOSTS.has(new URL(url).hostname);
    } catch {
        return false;
    }
}

export function assertLocalDatabase(accion = 'Este comando') {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('Falta DATABASE_URL.');
    if (isLocalDatabaseUrl(url)) return;

    const host = (() => { try { return new URL(url).hostname; } catch { return '(URL inválida)'; } })();
    if (process.env.ALLOW_REMOTE_DB === 'true') {
        console.warn(`Aviso: ${accion} se ejecutará contra una base remota (${host}) porque ALLOW_REMOTE_DB=true.`);
        return;
    }
    throw new Error(
        `${accion} solo se permite contra una base local, pero DATABASE_URL apunta a ${host}. ` +
        'Usa la base de Docker (npm run db:up) o, si de verdad quieres hacerlo en esa base, ' +
        'ejecútalo con ALLOW_REMOTE_DB=true.'
    );
}

// Ejecutado directamente: termina con error si la base no es local.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    try {
        assertLocalDatabase(process.argv[2] ?? 'Este comando');
    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
}
