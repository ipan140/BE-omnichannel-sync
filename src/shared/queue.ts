type QueueTask = () => Promise<void>;

/**
 * Per-key sequential task queue to prevent race conditions / overselling
 * when multiple stock updates for the same product arrive concurrently.
 */
class KeyedQueue {
  private chains = new Map<string, Promise<void>>();

  enqueue<T>(key: string, task: () => Promise<T>): Promise<T> {
    const prev = this.chains.get(key) ?? Promise.resolve();
    let resolveResult!: (value: T) => void;
    let rejectResult!: (reason?: unknown) => void;

    const resultPromise = new Promise<T>((resolve, reject) => {
      resolveResult = resolve;
      rejectResult = reject;
    });

    const next: Promise<void> = prev
      .then(() => task())
      .then(resolveResult, rejectResult)
      .finally(() => {
        if (this.chains.get(key) === next) {
          this.chains.delete(key);
        }
      });

    this.chains.set(key, next);
    return resultPromise;
  }
}

export const stockQueue = new KeyedQueue();
export type { QueueTask };
