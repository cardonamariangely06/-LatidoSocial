import { request } from '../shared/http-client.ts';
import type { Campaign, CampaignInput } from './campaign.model.ts';

export const campaignApi = {
    list: () => request<Campaign[]>('/campaigns'),
    get: (id: number) => request<Campaign>(`/campaigns/${id}`),
    create: (input: CampaignInput) => request<Campaign>('/campaigns', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: number, input: CampaignInput) => request<Campaign>(`/campaigns/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    remove: (id: number) => request<void>(`/campaigns/${id}`, { method: 'DELETE' }),
};