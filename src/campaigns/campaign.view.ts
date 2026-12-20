import { DoublyLinkedList } from '../shared/structures/linked-list.ts';
import { UndoRedoHistory } from '../shared/structures/undo-redo.ts';
import { campaignApi } from './campaign.api.ts';
import type { Campaign } from './campaign.model.ts';

type CampaignAction =
    | { type: 'create'; campaign: Campaign }
    | { type: 'delete'; campaign: Campaign };

/** Convierte una campaña existente en los datos necesarios para volver a crearla. */
function toCampaignInput(camp: Campaign) {
    return {
        organizerId: camp.organizerId,
        title: camp.title,
        description: camp.description,
        goalAmount: camp.goalAmount,
        deadline: camp.deadline,
    };
}

export function startCampaignView(): void {
    const form = document.getElementById('campaign-form') as HTMLFormElement | null;
    const organizerInput = document.getElementById('campaign-organizer') as HTMLInputElement | null;
    const titleInput = document.getElementById('campaign-title') as HTMLInputElement | null;
    const descInput = document.getElementById('campaign-desc') as HTMLTextAreaElement | null;
    const goalInput = document.getElementById('campaign-goal') as HTMLInputElement | null;
    const deadlineInput = document.getElementById('campaign-deadline') as HTMLInputElement | null;
    const formError = document.getElementById('form-error');
    const list = document.getElementById('campaign-list');
    const undoBtn = document.getElementById('undo-btn') as HTMLButtonElement | null;
    const redoBtn = document.getElementById('redo-btn') as HTMLButtonElement | null;
    const historyStatus = document.getElementById('history-status');
    const activityList = document.getElementById('activity-list');

    let campaigns: Campaign[] = [];
    let busyHistory = false;

    // H3.2: dos pilas (Stack) para deshacer (Ctrl+Z) y rehacer (Ctrl+Y).
    const history = new UndoRedoHistory<CampaignAction>();

    // H3.1: lista doblemente enlazada para el historial cronológico de acciones en la sesión.
    const activityTrail = new DoublyLinkedList<string>();

    /** Registra un evento en la lista doblemente enlazada (máximo 10 visibles). */
    function pushActivity(message: string): void {
        activityTrail.prepend(message);
        if (activityTrail.size > 10) {
            activityTrail.removeAt(activityTrail.size - 1);
        }
    }

    /** Actualiza los botones y el texto de estado de Deshacer/Rehacer. */
    function updateHistoryControls(statusMessage?: string): void {
        if (undoBtn) undoBtn.disabled = !history.canUndo();
        if (redoBtn) redoBtn.disabled = !history.canRedo();
        if (historyStatus && statusMessage !== undefined) {
            historyStatus.textContent = statusMessage;
        }
    }

    /** Dibuja las campañas activas y el historial de actividad en el DOM. */
    function render(): void {
        if (list) {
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

        if (activityList) {
            activityList.replaceChildren(
                ...activityTrail.toArray().map((entry) => {
                    const li = document.createElement('li');
                    li.textContent = entry;
                    return li;
                }),
            );
        }

        updateHistoryControls();
    }

    /** Carga las campañas desde la API al abrir la página. */
    async function load(): Promise<void> {
        try {
            campaigns = await campaignApi.list();
            render();
        } catch {
            if (formError) formError.textContent = 'No se pudieron cargar las campañas.';
        }
    }

    /** Elimina una campaña y guarda la acción en la pila para poder deshacerla. */
    async function removeCampaign(camp: Campaign): Promise<void> {
        await campaignApi.remove(camp.id);
        campaigns = campaigns.filter((c) => c.id !== camp.id);
        history.record({ type: 'delete', campaign: camp });
        pushActivity(`Eliminada: ${camp.title}`);
        updateHistoryControls(`Eliminaste "${camp.title}". Pulsa Ctrl+Z para deshacer.`);
        render();
    }

    /** Ejecuta Deshacer (Ctrl+Z) usando la pila `undoStack`. */
    async function handleUndo(): Promise<void> {
        if (busyHistory) return;
        const action = history.undo();
        if (!action) return;

        busyHistory = true;
        try {
            if (action.type === 'create') {
                await campaignApi.remove(action.campaign.id);
                campaigns = campaigns.filter((c) => c.id !== action.campaign.id);
                pushActivity(`Deshacer creación: ${action.campaign.title}`);
                updateHistoryControls(`Se deshizo la creación de "${action.campaign.title}".`);
            } else {
                const restored = await campaignApi.create(toCampaignInput(action.campaign));
                action.campaign = restored;
                campaigns = [restored, ...campaigns];
                pushActivity(`Deshacer eliminación: ${restored.title}`);
                updateHistoryControls(`Se restauró "${restored.title}".`);
            }
            render();
        } catch (error) {
            if (formError) {
                formError.textContent = error instanceof Error ? error.message : 'No se pudo deshacer';
            }
        } finally {
            busyHistory = false;
        }
    }

    /** Ejecuta Rehacer (Ctrl+Y) usando la pila `redoStack`. */
    async function handleRedo(): Promise<void> {
        if (busyHistory) return;
        const action = history.redo();
        if (!action) return;

        busyHistory = true;
        try {
            if (action.type === 'create') {
                const recreated = await campaignApi.create(toCampaignInput(action.campaign));
                action.campaign = recreated;
                campaigns = [recreated, ...campaigns];
                pushActivity(`Rehacer creación: ${recreated.title}`);
                updateHistoryControls(`Se rehizo la creación de "${recreated.title}".`);
            } else {
                await campaignApi.remove(action.campaign.id);
                campaigns = campaigns.filter((c) => c.id !== action.campaign.id);
                pushActivity(`Rehacer eliminación: ${action.campaign.title}`);
                updateHistoryControls(`Se volvió a eliminar "${action.campaign.title}".`);
            }
            render();
        } catch (error) {
            if (formError) {
                formError.textContent = error instanceof Error ? error.message : 'No se pudo rehacer';
            }
        } finally {
            busyHistory = false;
        }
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
                history.record({ type: 'create', campaign: created });
                pushActivity(`Creada: ${created.title}`);
                form.reset();
                updateHistoryControls(`Publicaste "${created.title}". Pulsa Ctrl+Z para deshacer.`);
                render();
            } catch (error) {
                if (formError) {
                    formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar';
                }
            }
        });
    }

    undoBtn?.addEventListener('click', () => void handleUndo());
    redoBtn?.addEventListener('click', () => void handleRedo());

    // Atajos de teclado globales: Ctrl+Z (Deshacer) y Ctrl+Y / Ctrl+Shift+Z (Rehacer).
    document.addEventListener('keydown', (event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
            return;
        }
        const mod = event.ctrlKey || event.metaKey;
        if (!mod) return;

        const key = event.key.toLowerCase();
        if (key === 'z' && !event.shiftKey) {
            event.preventDefault();
            void handleUndo();
        } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
            event.preventDefault();
            void handleRedo();
        }
    });

    void load();
}