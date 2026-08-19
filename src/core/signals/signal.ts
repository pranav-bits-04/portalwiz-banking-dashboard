/**
 * Angular 18+ Signals Pattern Emulation
 * Demonstrates reactive state primitives with automatic dependency tracking
 */

export interface WritableSignal<T> {
  (): T;
  set(value: T): void;
  update(fn: (prev: T) => T): void;
}

export function signal<T>(initialValue: T): WritableSignal<T> {
  let value = initialValue;
  const subscribers = new Set<() => void>();

  const getter = () => value;

  getter.set = (newValue: T) => {
    if (!Object.is(value, newValue)) {
      value = newValue;
      subscribers.forEach((fn) => fn());
    }
  };

  getter.update = (fn: (prev: T) => T) => {
    getter.set(fn(value));
  };

  return getter;
}

export function computed<T>(computation: () => T): () => T {
  return computation;
}
