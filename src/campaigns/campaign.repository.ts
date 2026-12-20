import type { Pool } from '../shared/db.ts';
import type { Campaign, CampaignInput } from './campaign.model.ts';

type CampaignRow = {
    id: number;
    organizador_id: number;
    titulo: string;
    descripcion: string;
    meta_monto: string | number;
    recaudado_monto: string | number;
    estado: string;
    fecha_limite: Date | string | null;
    creado_en: Date;
};

const COLUMNS =
    'id, organizador_id, titulo, descripcion, meta_monto, recaudado_monto, estado, fecha_limite, creado_en';

function formatDateOnly(value: Date | string | null): string | null {
    if (!value) return null;
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    return value.slice(0, 10);
}

function toCampaign(row: CampaignRow): Campaign {
    return {
        id: row.id,
        organizerId: row.organizador_id,
        title: row.titulo,
        description: row.descripcion,
        goalAmount: Number(row.meta_monto),
        raisedAmount: Number(row.recaudado_monto),
        status: row.estado,
        deadline: formatDateOnly(row.fecha_limite),
        createdAt: row.creado_en.toISOString(),
    };
}

export function createCampaignRepository(pool: Pool) {
    return {
        async list(): Promise<Campaign[]> {
            const { rows } = await pool.query<CampaignRow>(
                `SELECT ${COLUMNS} FROM campana ORDER BY creado_en DESC, id DESC LIMIT 500`,
            );
            return rows.map(toCampaign);
        },

        async findById(id: number): Promise<Campaign | null> {
            const { rows } = await pool.query<CampaignRow>(
                `SELECT ${COLUMNS} FROM campana WHERE id = $1`,
                [id],
            );
            const row = rows[0];
            return row ? toCampaign(row) : null;
        },

        async create(input: CampaignInput): Promise<Campaign> {
            const { rows } = await pool.query<CampaignRow>(
                `INSERT INTO campana (organizador_id, titulo, descripcion, meta_monto, fecha_limite)
                 VALUES ($1, $2, $3, $4, $5)
                 RETURNING ${COLUMNS}`,
                [
                    input.organizerId,
                    input.title,
                    input.description,
                    input.goalAmount,
                    input.deadline || null,
                ],
            );
            return toCampaign(rows[0]!);
        },

        async update(id: number, input: CampaignInput): Promise<Campaign | null> {
            const { rows } = await pool.query<CampaignRow>(
                `UPDATE campana
                 SET organizador_id = $2,
                     titulo = $3,
                     descripcion = $4,
                     meta_monto = $5,
                     fecha_limite = $6
                 WHERE id = $1
                 RETURNING ${COLUMNS}`,
                [
                    id,
                    input.organizerId,
                    input.title,
                    input.description,
                    input.goalAmount,
                    input.deadline || null,
                ],
            );
            const row = rows[0];
            return row ? toCampaign(row) : null;
        },

        async remove(id: number): Promise<boolean> {
            const result = await pool.query('DELETE FROM campana WHERE id = $1', [id]);
            return (result.rowCount ?? 0) > 0;
        },

        /** Inserta múltiples campañas en lotes parametrizados dentro de una transacción (H5.3). */
        async createMany(inputs: readonly CampaignInput[]): Promise<number> {
            if (inputs.length === 0) return 0;

            const client = await pool.connect();
            try {
                await client.query('BEGIN');
                const batchSize = 200;
                let inserted = 0;

                for (let start = 0; start < inputs.length; start += batchSize) {
                    const batch = inputs.slice(start, start + batchSize);
                    const params: unknown[] = [];
                    const placeholders = batch.map((item, idx) => {
                        const base = idx * 5;
                        params.push(
                            item.organizerId,
                            item.title,
                            item.description,
                            item.goalAmount,
                            item.deadline || null,
                        );
                        return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`;
                    });

                    const result = await client.query(
                        `INSERT INTO campana (organizador_id, titulo, descripcion, meta_monto, fecha_limite)
                         VALUES ${placeholders.join(', ')}`,
                        params,
                    );
                    inserted += result.rowCount ?? batch.length;
                }

                await client.query('COMMIT');
                return inserted;
            } catch (error) {
                await client.query('ROLLBACK');
                throw error;
            } finally {
                client.release();
            }
        },
    };
}

export type CampaignRepository = ReturnType<typeof createCampaignRepository>;