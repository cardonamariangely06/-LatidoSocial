import type { Pool } from '../shared/db.ts';
import type { Donation, DonationInput } from './donation.model.ts';

type DonationRow = {
    id: number;
    campaign_id: number;
    amount: string | number;
    donor_name: string;
    created_at: Date;
};

const COLUMNS = 'id, campaign_id, amount, donor_name, created_at';

function toDonation(row: DonationRow): Donation {
    return {
        id: row.id,
        campaignId: row.campaign_id,
        amount: Number(row.amount),
        donorName: row.donor_name,
        createdAt: row.created_at.toISOString(),
    };
}

export function createDonationRepository(pool: Pool) {
    return {
        async list(): Promise<Donation[]> {
            const { rows } = await pool.query<DonationRow>(
                `SELECT ${COLUMNS} FROM donations ORDER BY created_at DESC LIMIT 500`
            );
            return rows.map(toDonation);
        },

        async create(input: DonationInput): Promise<Donation> {
            const { rows } = await pool.query<DonationRow>(
                `INSERT INTO donations (campaign_id, amount, donor_name) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
                [input.campaignId, input.amount, input.donorName]
            );
            return toDonation(rows[0]!);
        },
    };
}

export type DonationRepository = ReturnType<typeof createDonationRepository>;