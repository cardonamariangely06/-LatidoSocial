import { HashTable } from '../shared/structures/hash-table.ts';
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
    const queueCount = document.getElementById('queue-count');
    const queueStatus = document.getElementById('queue-status');
    const processQueueBtn = document.getElementById('process-queue-btn') as HTMLButtonElement | null;
    const lookupInput = document.getElementById('campaign-lookup-input') as HTMLInputElement | null;
    const lookupBtn = document.getElementById('campaign-lookup-btn') as HTMLButtonElement | null;
    const lookupResult = document.getElementById('lookup-result');
    const csvFileInput = document.getElementById('csv-file-input') as HTMLInputElement | null;
    const csvImportBtn = document.getElementById('csv-import-btn') as HTMLButtonElement | null;
    const csvStatus = document.getElementById('csv-status');
    const csvErrorsList = document.getElementById('csv-errors');

    let campaigns: Campaign[] = [];
    let busyHistory = false;

    // H3.4: tabla hash propia para buscar campañas por código ("CAMP-<id>") en O(1) promedio.
    const campaignIndex = new HashTable<Campaign>();

    // H3.2: dos pilas (Stack) para deshacer (Ctrl+Z) y rehacer (Ctrl+Y).
    const history = new UndoRedoHistory<CampaignAction>();

    // H3.1: lista doblemente enlazada para el historial cronológico de acciones en la sesión.
    const activityTrail = new DoublyLinkedList<string>();

    // H3.3: cola de prioridad para procesar avisos (1 = emergencia/alta meta, 2 = normal, 3 = baja).
    const notificationQueue = new PriorityQueue<CampaignNotification>();

    /** Encola una notificación según su prioridad y actualiza el contador visual. */
    function enqueueNotification(label: string, priority: number): void {
        notificationQueue.enqueue({ label, priority }, priority);
        updateQueueControls();
    }

    /** Actualiza el botón y el contador de la cola de notificaciones. */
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

    /** Dibuja las campañas activas, actualiza la tabla hash y muestra el historial en el DOM. */
    function render(): void {
        campaignIndex.clear();
        for (const camp of campaigns) {
            campaignIndex.set(`CAMP-${camp.id}`, camp);
        }

        if (list) {
            list.replaceChildren(
                ...campaigns.map((camp) => {
                    const item = document.createElement('li');
                    item.className = 'campaign-card';

                    const code = document.createElement('small');
                    code.className = 'muted';
                    code.textContent = `Código: CAMP-${camp.id}`;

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

                    item.append(code, title, desc, goal, removeBtn);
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
        enqueueNotification(`Campaña eliminada: ${camp.title}`, 3);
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
                // Metas >= $5.000 entran como prioridad 1 (emergencia); el resto prioridad 2 (normal).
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

    lookupBtn?.addEventListener('click', () => {
        if (!lookupInput || !lookupResult) return;
        const key = lookupInput.value.trim().toUpperCase();
        if (!key) {
            lookupResult.textContent = 'Escribe un código, por ejemplo CAMP-1.';
            return;
        }
        const found = campaignIndex.get(key);
        lookupResult.textContent = found
            ? `Encontrada en O(1): ${found.title} — Meta $${found.goalAmount}`
            : `No existe ninguna campaña con el código ${key}.`;
    });

    // H5.3: importar archivo CSV desde el navegador y mostrar errores línea por línea.
    csvImportBtn?.addEventListener('click', async () => {
        if (!csvFileInput || !csvStatus || !csvErrorsList) return;
        const file = csvFileInput.files?.[0];
        if (!file) {
            csvStatus.textContent = 'Selecciona un archivo .csv antes de importar.';
            return;
        }

        csvStatus.textContent = 'Importando CSV...';
        csvErrorsList.replaceChildren();
        try {
            const text = await file.text();
            const result = await campaignApi.importCsv(text);
            csvStatus.textContent = `Importadas: ${result.imported} campañas | Errores: ${result.totalErrors}`;

            if (result.errors.length > 0) {
                csvErrorsList.replaceChildren(
                    ...result.errors.slice(0, 20).map((err) => {
                        const li = document.createElement('li');
                        li.textContent = `Línea ${err.line}: ${err.message}`;
                        return li;
                    }),
                );
            }

            if (result.imported > 0) {
                pushActivity(`Importación CSV: ${result.imported} campañas cargadas`);
                enqueueNotification(`Carga masiva CSV: ${result.imported} campañas`, 2);
                await load();
            }
        } catch (error) {
            csvStatus.textContent = error instanceof Error ? error.message : 'Error al importar CSV';
        }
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