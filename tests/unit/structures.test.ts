// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';
import { PriorityQueue, Queue } from '../../src/shared/structures/queue.ts';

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

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    expect(queue.isEmpty()).toBe(true);
    expect(queue.dequeue()).toBeUndefined();

    queue.enqueue('turno #1');
    queue.enqueue('turno #2');
    queue.enqueue('turno #3');

    expect(queue.size).toBe(3);
    expect(queue.peek()).toBe('turno #1');
    expect(queue.dequeue()).toBe('turno #1');
    expect(queue.dequeue()).toBe('turno #2');
    expect(queue.dequeue()).toBe('turno #3');
    expect(queue.isEmpty()).toBe(true);
    expect(queue.dequeue()).toBeUndefined();
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;
    const start = performance.now();

    for (let i = 0; i < total; i++) {
      queue.enqueue(i);
    }
    for (let i = 0; i < total; i++) {
      expect(queue.dequeue()).toBe(i);
    }

    const elapsedMs = performance.now() - start;
    expect(queue.size).toBe(0);
    // Con nodos enlazados (O(1)) tarda unas decenas de ms; con Array.shift() tardaría varios segundos.
    expect(elapsedMs).toBeLessThan(1500);
  });

  it('PriorityQueue saca primero las notificaciones más urgentes y respeta FIFO en empates', () => {
    const pq = new PriorityQueue<string>();
    pq.enqueue('boletín semanal', 3);
    pq.enqueue('donación recibida #1', 2);
    pq.enqueue('emergencia médica urgente', 1);
    pq.enqueue('donación recibida #2', 2);

    expect(pq.peek()).toBe('emergencia médica urgente');
    expect(pq.dequeue()).toBe('emergencia médica urgente');
    expect(pq.dequeue()).toBe('donación recibida #1');
    expect(pq.dequeue()).toBe('donación recibida #2');
    expect(pq.dequeue()).toBe('boletín semanal');
    expect(pq.isEmpty()).toBe(true);
  });

  it('PriorityQueue procesa 10.000 elementos en orden de prioridad en O(log n)', () => {
    const pq = new PriorityQueue<number>();
    for (let i = 0; i < 10_000; i++) {
      const priority = (i * 7919) % 100;
      pq.enqueue(priority, priority);
    }

    let previous = -1;
    while (!pq.isEmpty()) {
      const current = pq.dequeue()!;
      expect(current).toBeGreaterThanOrEqual(previous);
      previous = current;
    }
  });
});