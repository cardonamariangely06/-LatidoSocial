// Historia H5.3 · Importar y exportar campañas en formato CSV.
// Valida cada fila con el esquema Zod (`CampaignInput`) y reporta errores línea por línea.
import { parseCsvLine, stringifyCsv } from '../shared/csv.ts';
import { CampaignInput, type Campaign } from './campaign.model.ts';

export type CsvRowError = {
    line: number;
    message: string;
};

export type CampaignCsvImportResult = {
    valid: CampaignInput[];
    errors: CsvRowError[];
};

const EXPORT_HEADERS = [
    'id',
    'organizerId',
    'title',
    'description',
    'goalAmount',
    'raisedAmount',
    'status',
    'deadline',
    'createdAt',
] as const;

/** Exporta una lista de campañas a texto CSV listo para descargar o abrir en Excel. */
export function campaignsToCsv(campaigns: readonly Campaign[]): string {
    const rows = campaigns.map((camp) => [
        camp.id,
        camp.organizerId,
        camp.title,
        camp.description,
        camp.goalAmount,
        camp.raisedAmount,
        camp.status,
        camp.deadline ?? '',
        camp.createdAt,
    ]);
    return stringifyCsv([EXPORT_HEADERS, ...rows]);
}

/**
 * Parsea un CSV de campañas y valida cada fila con Zod.
 * - Soporta encabezado con nombres en inglés (`organizerId,title,description,goalAmount,deadline`).
 * - Ignora líneas completamente vacías.
 * - Devuelve por separado las filas válidas y los errores con su número de línea real (1-based).
 */
export function parseCampaignCsv(csvText: string): CampaignCsvImportResult {
    const lines = csvText.replace(/^\uFEFF/, '').split(/\r?\n/);
    const valid: CampaignInput[] = [];
    const errors: CsvRowError[] = [];

    if (lines.length === 0 || !lines[0]?.trim()) {
        errors.push({ line: 1, message: 'El archivo CSV está vacío.' });
        return { valid, errors };
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
    const col = {
        organizerId: headers.indexOf('organizerid'),
        title: headers.indexOf('title'),
        description: headers.indexOf('description'),
        goalAmount: headers.indexOf('goalamount'),
        deadline: headers.indexOf('deadline'),
    };

    if (col.organizerId === -1 || col.title === -1 || col.description === -1 || col.goalAmount === -1) {
        errors.push({
            line: 1,
            message: 'Encabezado inválido. Se requieren: organizerId, title, description, goalAmount.',
        });
        return { valid, errors };
    }

    for (let i = 1; i < lines.length; i++) {
        const rawLine = lines[i]!;
        if (!rawLine.trim()) continue;

        const lineNumber = i + 1; // Línea 1 es el encabezado
        const cells = parseCsvLine(rawLine);

        const parsed = CampaignInput.safeParse({
            organizerId: cells[col.organizerId]?.trim(),
            title: cells[col.title] ?? '',
            description: cells[col.description] ?? '',
            goalAmount: cells[col.goalAmount]?.trim(),
            deadline: col.deadline >= 0 ? cells[col.deadline]?.trim() || null : null,
        });

        if (parsed.success) {
            valid.push(parsed.data);
        } else {
            const detail = parsed.error.issues.map((issue) => issue.message).join('; ');
            errors.push({ line: lineNumber, message: detail });
        }
    }

    return { valid, errors };
}