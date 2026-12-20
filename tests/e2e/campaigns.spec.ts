// Prueba de extremo a extremo (E2E): un navegador real usa LatidoSocial contra PostgreSQL real.
// Ejecuta: npm run test:e2e (la primera vez: npx playwright install chromium)
import { expect, test } from '@playwright/test';
import pg from 'pg';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI no hay .env: las variables llegan desde el workflow.
}

const dbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '';

// Preparamos la base limpia con un organizador (id = 1) antes de cada prueba
// para que la clave foránea `campana.organizador_id -> usuario(id)` siempre exista.
test.beforeEach(async () => {
    const client = new pg.Client({ connectionString: dbUrl });
    await client.connect();
    try {
        await client.query(
            'TRUNCATE TABLE donacion, campana_categorias, actualizacion, campana, usuario RESTART IDENTITY CASCADE',
        );
        await client.query(
            `INSERT INTO usuario (nombre, email, password_hash, rol)
       VALUES ($1, $2, $3, $4)`,
            ['Organizador E2E', 'org-e2e@latidosocial.test', 'hash_e2e', 'organizador'],
        );
    } finally {
        await client.end();
    }
});

test('una persona crea una campaña solidaria, la ve tras recargar y la elimina', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'LatidoSocial' })).toBeVisible();

    const title = `Campaña E2E ${Date.now()}`;
    await page.getByLabel('Título').fill(title);
    await page.getByLabel('Descripción').fill('Recaudación solidaria para medicamentos comunitarios.');
    await page.getByLabel('Meta ($)').fill('1200');
    await page.getByRole('button', { name: 'Publicar campaña' }).click();

    const cardHeading = page.getByRole('heading', { level: 3, name: title });
    await expect(cardHeading).toBeVisible();

    // Recargamos para confirmar que se guardó en PostgreSQL
    await page.reload();
    await expect(cardHeading).toBeVisible();

    // Eliminamos la campaña desde la tarjeta
    await page.getByRole('button', { name: 'Eliminar' }).click();
    await expect(cardHeading).toHaveCount(0);
});

test('muestra un error si los datos de la campaña son inválidos', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Publicar campaña' }).click();
    await expect(page.getByRole('alert')).not.toBeEmpty();
});
test('permite deshacer con Ctrl+Z y rehacer con Ctrl+Y (H3.2)', async ({ page }) => {
    await page.goto('/');

    const title = `Campaña Undo ${Date.now()}`;
    await page.getByLabel('Título').fill(title);
    await page.getByLabel('Descripción').fill('Campaña para verificar pilas de deshacer y rehacer.');
    await page.getByLabel('Meta ($)').fill('900');
    await page.getByRole('button', { name: 'Publicar campaña' }).click();

    const cardHeading = page.getByRole('heading', { level: 3, name: title });
    await expect(cardHeading).toBeVisible();

    // Ctrl+Z deshace la creación
    await page.keyboard.press('Control+z');
    await expect(cardHeading).toHaveCount(0);

    // Ctrl+Y rehace la creación
    await page.keyboard.press('Control+y');
    await expect(cardHeading).toBeVisible();
});