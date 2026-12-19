import type { Pool } from '../shared/db.ts';
import type { User, UserInput } from './user.model.ts';

type UserRow = {
    id: number;
    name: string;
    email: string;
    created_at: Date;
};

const COLUMNS = 'id, name, email, created_at';

function toUser(row: UserRow): User {
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        createdAt: row.created_at.toISOString(),
    };
}

export function createUserRepository(pool: Pool) {
    return {
        async list(): Promise<User[]> {
            const { rows } = await pool.query<UserRow>(`SELECT ${COLUMNS} FROM users ORDER BY created_at DESC LIMIT 500`);
            return rows.map(toUser);
        },

        async create(input: UserInput): Promise<User> {
            const { rows } = await pool.query<UserRow>(
                `INSERT INTO users (name, email) VALUES ($1, $2) RETURNING ${COLUMNS}`,
                [input.name, input.email]
            );
            return toUser(rows[0]!);
        },
    };
}

export type UserRepository = ReturnType<typeof createUserRepository>;