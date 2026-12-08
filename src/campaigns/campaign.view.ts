import { campaignApi } from './campaign.api.ts';
import type { Campaign } from './campaign.model.ts';

export function startCampaignView(): void {
    const form = document.getElementById('campaign-form') as HTMLFormElement | null;
    const organizerInput = document.getElementById('campaign-organizer') as HTMLInputElement | null;
    const titleInput = document.getElementById('campaign-title') as HTMLInputElement | null;
    const descInput = document.getElementById('campaign-desc') as HTMLTextAreaElement | null;
    const goalInput = document.getElementById('campaign-goal') as HTMLInputElement | null;
    const deadlineInput = document.getElementById('campaign-deadline') as HTMLInputElement | null;
    const formError = document.getElementById('form-error');
    const list = document.getElementById('campaign-list');

    let campaigns: Campaign[] = [];

    function render(): void {
        if (!list) return;
        list.replaceChildren(
            ...campaigns.map((camp) => {
                const item = document.createElement('li');
                item.className = 'campaign-card';

                const title = document.createElement('h3');
                title.textContent = camp.title;

                const desc = document.createElement('p');
                desc.textContent = camp.description;

                const goal = document.createElement('span');
                goal.textContent = `Meta: $${camp.goalAmount} | Recaudado: $${camp.raisedAmount}`;

                const removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.textContent = 'Eliminar';
                removeBtn.addEventListener('click', () => void removeCampaign(camp));

                item.append(title, desc, goal, removeBtn);
                return item;
            }),
        );
    }

    async function load(): Promise<void> {
        try {
            campaigns = await campaignApi.list();
            render();
        } catch {
            if (formError) formError.textContent = 'No se pudieron cargar las campañas.';
        }
    }

    async function removeCampaign(camp: Campaign): Promise<void> {
        await campaignApi.remove(camp.id);
        campaigns = campaigns.filter((c) => c.id !== camp.id);
        render();
    }

    if (form && titleInput && descInput && goalInput) {
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (formError) formError.textContent = '';
            try {
                const organizerId = organizerInput?.value ? Number(organizerInput.value) : 1;
                const deadline = deadlineInput?.value?.trim() || null;

                const created = await campaignApi.create({
                    organizerId,
                    title: titleInput.value,
                    description: descInput.value,
                    goalAmount: parseFloat(goalInput.value),
                    deadline,
                });
                campaigns = [created, ...campaigns];
                form.reset();
                render();
            } catch (error) {
                if (formError) {
                    formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar';
                }
            }
        });
    }

    load();
}