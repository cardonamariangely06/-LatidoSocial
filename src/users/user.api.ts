import { request } from '../shared/http-client.ts';
import type { User, UserInput } from './user.model.ts';

export const userApi = {
    list: () => request<User[]>('/api/users'),
    create: (input: UserInput) => request<User>('/api/users', { method: 'POST', body: JSON.stringify(input) }),
};