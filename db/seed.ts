import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL = 10000;
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  // 1. Insertar un usuario y categoría base por si las tablas están vacías
  const userResult = await client.query(`
    INSERT INTO usuario (nombre, email, password_hash, rol)
    VALUES ('Organizador Test', 'organizador@latidosocial.org', 'hash_falso', 'organizador')
    ON CONFLICT (email) DO UPDATE SET nombre = EXCLUDED.nombre
    RETURNING id;
  `);
  const organizadorId = userResult.rows[0].id;

  const campanaResult = await client.query(`
    INSERT INTO campana (organizador_id, titulo, descripcion, meta_monto, estado)
    VALUES ($1, 'Campaña Masiva de Prueba', 'Descripción de prueba para la simulación masiva.', 50000.00, 'activa')
    RETURNING id;
  `, [organizadorId]);
  const campanaId = campanaResult.rows[0].id;

  // 2. Generar los 10.000 registros de prueba masivos en la tabla `donacion` usando generate_series
  console.log(`Generando ${TOTAL.toLocaleString('es-VE')} registros de donaciones...`);

  await client.query(`
    INSERT INTO donacion (campana_id, monto, mensaje, es_anonima, creado_en)
    SELECT 
      $1 AS campana_id,
      (random() * 200 + 10)::numeric(12,2) AS monto,
      'Donación de prueba masiva #' || n AS mensaje,
      (n % 2 = 0) AS es_anonima,
      now() - (n || ' minutes')::interval AS creado_en
    FROM generate_series(1, $2::int) AS n;
  `, [campanaId, TOTAL]);

  await client.query('COMMIT');
  console.log(`¡Listo! ${TOTAL.toLocaleString('es-VE')} registros de prueba insertados en la base de datos.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
