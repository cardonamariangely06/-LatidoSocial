// Historia H5.3 · Utilidades simples y reutilizables para leer y generar CSV.
// Vive en src/shared/ porque no conoce reglas de campañas ni de ninguna funcionalidad.

/** Escapa una celda CSV si contiene coma, comillas o salto de línea. */
export function escapeCsvCell(value: string | number | null | undefined): string {
    const text = value === null || value === undefined ? '' : String(value);
    if (text.includes(',') || text.includes('"') || text.includes('\n') || text.includes('\r')) {
        return `"${text.replaceAll('"', '""')}"`;
    }
    return text;
}

/** Convierte una matriz de filas en texto CSV con saltos de línea `\n`. */
export function stringifyCsv(rows: readonly (readonly (string | number | null | undefined)[])[]): string {
    return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

/**
 * Divide una línea CSV en columnas respetando comillas dobles y comas dentro de comillas.
 * Ejemplo: `1,"Salud, vida",1500` -> ['1', 'Salud, vida', '1500'].
 */
export function parseCsvLine(line: string): string[] {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i]!;

        if (inQuotes) {
            if (ch === '"') {
                if (line[i + 1] === '"') {
                    current += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                current += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            cells.push(current);
            current = '';
        } else {
            current += ch;
        }
    }

    cells.push(current);
    return cells;
}