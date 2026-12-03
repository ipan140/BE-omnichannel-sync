type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>();

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  /** Simple sliding-window rate limiter per key (e.g., per shopId). */
  allowRequest(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const entry = this.get<{ count: number; resetAt: number }>(key);
    if (!entry || now > entry.resetAt) {
      this.set(key, { count: 1, resetAt: now + windowMs }, windowMs);
      return true;
    }
    if (entry.count >= maxRequests) return false;
    this.set(key, { count: entry.count + 1, resetAt: entry.resetAt }, entry.resetAt - now);
    return true;
  }
}

export const cache = new MemoryCache();
