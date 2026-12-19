import { request } from '../shared/http-client.ts';
import type { Donation, DonationInput } from './donation.model.ts';

export const donationApi = {
    list: () => request<Donation[]>('/donations'),
    create: (input: DonationInput) => request<Donation>('/donations', { method: 'POST', body: JSON.stringify(input) }),
};