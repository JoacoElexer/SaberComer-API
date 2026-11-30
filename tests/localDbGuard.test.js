import { isLocalDatabaseUrl, assertLocalDatabase } from '../scripts/localDbGuard.js';

describe('Protección de base local', () => {
    const original = { url: process.env.DATABASE_URL, allow: process.env.ALLOW_REMOTE_DB };
    afterEach(() => {
        process.env.DATABASE_URL = original.url;
        if (original.allow === undefined) delete process.env.ALLOW_REMOTE_DB;
        else process.env.ALLOW_REMOTE_DB = original.allow;
    });

    test.each([
        'postgresql://postgres:postgres@localhost:5432/sabercomer',
        'postgresql://postgres:postgres@127.0.0.1:5432/sabercomer',
        'postgresql://postgres:postgres@[::1]:5432/sabercomer'
    ])('%s es local', (url) => {
        expect(isLocalDatabaseUrl(url)).toBe(true);
    });

    test.each([
        'postgresql://avnadmin:x@sabercomer-db-service-sabercomer-db.k.aivencloud.com:25682/defaultdb?sslmode=require',
        'postgresql://u:p@localhost.ejemplo.com:5432/db',
        'no-es-una-url'
    ])('%s no es local', (url) => {
        expect(isLocalDatabaseUrl(url)).toBe(false);
    });

    test('rechaza una base remota y lo permite solo con ALLOW_REMOTE_DB=true', () => {
        process.env.DATABASE_URL = 'postgresql://u:p@db.aivencloud.com:25682/defaultdb';
        delete process.env.ALLOW_REMOTE_DB;
        expect(() => assertLocalDatabase('El seed')).toThrow(/El seed solo se permite contra una base local.*db\.aivencloud\.com/);

        process.env.ALLOW_REMOTE_DB = 'true';
        const warn = console.warn;
        console.warn = () => {};
        try {
            expect(() => assertLocalDatabase('El seed')).not.toThrow();
        } finally {
            console.warn = warn;
        }
    });

    test('acepta la base local de Docker', () => {
        process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/sabercomer';
        expect(() => assertLocalDatabase()).not.toThrow();
    });
});
