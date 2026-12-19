// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.isEmpty()).toBe(true);

    list.append('donación #1');
    list.append('donación #2');
    list.prepend('campaña creada');

    expect(list.size).toBe(3);
    expect(list.isEmpty()).toBe(false);
    expect(list.get(0)).toBe('campaña creada');
    expect(list.get(2)).toBe('donación #2');
    expect(list.toArray()).toEqual(['campaña creada', 'donación #1', 'donación #2']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.append(30);
    list.append(40);

    // Eliminar en el medio
    expect(list.removeAt(1)).toBe(20);
    expect(list.toArray()).toEqual([10, 30, 40]);
    expect(list.toReverseArray()).toEqual([40, 30, 10]);

    // Eliminar al inicio y al final
    expect(list.removeAt(0)).toBe(10);
    expect(list.removeAt(1)).toBe(40);
    expect(list.toArray()).toEqual([30]);

    // Eliminar el único elemento restante y probar índices fuera de rango
    expect(list.removeAt(0)).toBe(30);
    expect(list.isEmpty()).toBe(true);
    expect(list.removeAt(0)).toBeUndefined();
    expect(list.removeAt(-1)).toBeUndefined();
  });

  it('toArray recorre de inicio a fin y toReverseArray de fin a inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('A');
    list.append('B');
    list.append('C');

    expect(list.toArray()).toEqual(['A', 'B', 'C']);
    expect(list.toReverseArray()).toEqual(['C', 'B', 'A']);

    list.clear();
    expect(list.size).toBe(0);
    expect(list.toArray()).toEqual([]);
  });
});