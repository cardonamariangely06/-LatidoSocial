import { DoublyLinkedList } from '../shared/structures/linked-list.ts';
import { PriorityQueue } from '../shared/structures/queue.ts';
import { UndoRedoHistory } from '../shared/structures/undo-redo.ts';
import { campaignApi } from './campaign.api.ts';
import type { Campaign } from './campaign.model.ts';

type CampaignAction =
    | { type: 'create'; campaign: Campaign }
    | { type: 'delete'; campaign: Campaign };

type CampaignNotification = {
    label: string;
    priority: number;
};

/** Convierte una campaña existente en los datos necesarios para volver a crearla. */
function toCampaignInput(campaign: Campaign) {
    return {
        organizerId: campaign.organizerId,
        title: campaign.title,
        description: campaign.description,
        goalAmount: campaign.goalAmount,
        deadline: campaign.deadline,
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

    const queueCount = document.getElementById('queue-count');
    const queueStatus = document.getElementById('queue-status');
    const processQueueBtn = document.getElementById('process-queue-btn') as HTMLButtonElement | null;

    let campaigns: Campaign[] = [];
    let busyHistory = false;

    // H3.2: dos pilas (Stack) para deshacer (Ctrl+Z) y rehacer (Ctrl+Y).
    const history = new UndoRedoHistory<CampaignAction>();

    // H3.1: lista doblemente enlazada para el historial cronológico de acciones en la sesión.
    const activityTrail = new DoublyLinkedList<string>();

    // H3.3: cola de prioridad para procesar avisos (1 = emergencia/alta meta, 2 = normal, 3 = baja).
    const notificationQueue = new PriorityQueue<CampaignNotification>();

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

    /** Encola una notificación según su prioridad y actualiza el contador visual. */
    function enqueueNotification(label: string, priority: number): void {
        notificationQueue.enqueue({ label, priority }, priority);
        updateQueueControls();
    }

    /** Actualiza el botón, el contador y el estado de la cola de notificaciones. */
    function updateQueueControls(processedText?: string): void {
        if (queueCount) queueCount.textContent = `(${notificationQueue.size})`;
        if (processQueueBtn) processQueueBtn.disabled = notificationQueue.isEmpty();
        if (queueStatus) {
            if (processedText) {
                queueStatus.textContent = processedText;
            } else {
                const next = notificationQueue.peek();
                queueStatus.textContent = next
                    ? `Siguiente en cola (prioridad ${next.priority}): ${next.label}`
                    : 'Sin avisos pendientes.';
            }
        }
    }

    /** Dibuja las campañas activas y el historial de actividad en el DOM. */
    function render(): void {
        if (list) {
            list.replaceChildren(
                ...campaigns.map((campaign) => {
                    const item = document.createElement('li');
                    item.className = 'campaign-card';

                    const title = document.createElement('h3');
                    title.textContent = campaign.title;

                    const desc = document.createElement('p');
                    desc.textContent = campaign.description;

                    const goal = document.createElement('span');
                    goal.className = 'meta';
                    goal.textContent = `Meta: $${campaign.goalAmount} | Recaudado: $${campaign.raisedAmount}`;

                    const removeBtn = document.createElement('button');
                    removeBtn.type = 'button';
                    removeBtn.textContent = 'Eliminar';
                    removeBtn.addEventListener('click', () => void removeCampaign(campaign));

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
        updateQueueControls();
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
    async function removeCampaign(campaign: Campaign): Promise<void> {
        await campaignApi.remove(campaign.id);
        campaigns = campaigns.filter((c) => c.id !== campaign.id);
        history.record({ type: 'delete', campaign });
        pushActivity(`Eliminada: ${campaign.title}`);
        enqueueNotification(`Campaña eliminada: ${campaign.title}`, 3);
        updateHistoryControls(`Eliminaste "${campaign.title}". Pulsa Ctrl+Z para deshacer.`);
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
                const deadline = deadlineInput?.value.trim() || null;
                const created = await campaignApi.create({
                    organizerId,
                    title: titleInput.value,
                    description: descInput.value,
                    goalAmount: parseFloat(goalInput.value),
                    deadline,
                });
                campaigns = [created, ...campaigns];
                history.record({ type: 'create', campaign: created });
                pushActivity(`Creado: ${created.title}`);
                const priority = created.goalAmount >= 5000 ? 1 : 2;
                enqueueNotification(`Nueva campaña: ${created.title} ($${created.goalAmount})`, priority);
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

    processQueueBtn?.addEventListener('click', () => {
        const next = notificationQueue.dequeue();
        if (!next) return;
        pushActivity(`Aviso procesado (P${next.priority}): ${next.label}`);
        updateQueueControls(`Procesado (prioridad ${next.priority}): ${next.label}`);
        render();
    });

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