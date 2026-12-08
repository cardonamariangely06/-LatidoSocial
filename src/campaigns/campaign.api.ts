import { request } from '../shared/http-client.ts';
import type { Campaign, CampaignInput } from './campaign.model.ts';

export const campaignApi = {
    list: () => request<Campaign[]>('/api/campaigns'),
    get: (id: number) => request<Campaign>(`/api/campaigns/${id}`),
    create: (input: CampaignInput) => request<Campaign>('/api/campaigns', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: number, input: CampaignInput) => request<Campaign>(`/api/campaigns/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    remove: (id: number) => request<void>(`/api/campaigns/${id}`, { method: 'DELETE' }),
};