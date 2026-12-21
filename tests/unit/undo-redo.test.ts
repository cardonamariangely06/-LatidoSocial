// Pruebas unitarias de UndoRedoHistory (H3.2): deshacer y rehacer con dos pilas.
import { describe, expect, it } from 'vitest';
import { UndoRedoHistory } from '../../src/shared/structures/undo-redo.ts';

describe('UndoRedoHistory (H3.2)', () => {
    it('empieza vacío sin acciones para deshacer ni rehacer', () => {
        const history = new UndoRedoHistory<string>();
        expect(history.canUndo()).toBe(false);
        expect(history.canRedo()).toBe(false);
        expect(history.undo()).toBeUndefined();
        expect(history.redo()).toBeUndefined();
    });

    it('deshace y rehace en orden LIFO (última acción primero)', () => {
        const history = new UndoRedoHistory<string>();
        history.record('crear:salud');
        history.record('crear:educacion');

        expect(history.canUndo()).toBe(true);
        expect(history.undoCount).toBe(2);

        expect(history.undo()).toBe('crear:educacion');
        expect(history.canRedo()).toBe(true);
        expect(history.redoCount).toBe(1);

        expect(history.undo()).toBe('crear:salud');
        expect(history.canUndo()).toBe(false);

        expect(history.redo()).toBe('crear:salud');
        expect(history.redo()).toBe('crear:educacion');
        expect(history.canRedo()).toBe(false);
    });

    it('registrar una acción nueva limpia la pila de rehacer', () => {
        const history = new UndoRedoHistory<string>();
        history.record('paso-1');
        history.record('paso-2');
        expect(history.undo()).toBe('paso-2');
        expect(history.canRedo()).toBe(true);

        history.record('paso-3');
        expect(history.canRedo()).toBe(false);
        expect(history.redo()).toBeUndefined();
        expect(history.undo()).toBe('paso-3');
    });
});