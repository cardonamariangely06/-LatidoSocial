import { request } from '../shared/http-client.ts';
import type { CsvRowError } from './campaign.csv.ts';
import type { Campaign, CampaignInput } from './campaign.model.ts';

export type CsvImportResponse = {
    imported: number;
    totalErrors: number;
    errors: CsvRowError[];
};

export const campaignApi = {
    list: () => request<Campaign[]>('/campaigns'),
    get: (id: number) => request<Campaign>(`/campaigns/${id}`),
    create: (input: CampaignInput) =>
        request<Campaign>('/campaigns', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: number, input: CampaignInput) =>
        request<Campaign>(`/campaigns/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    remove: (id: number) => request<void>(`/campaigns/${id}`, { method: 'DELETE' }),
    importCsv: (csv: string) =>
        request<CsvImportResponse>('/campaigns/import', { method: 'POST', body: JSON.stringify({ csv }) }),
};