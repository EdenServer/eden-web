export interface CacheOptions {
  interval?: number;
  maxEntries?: number;
}

export interface FetchOptions extends CacheOptions {
  key: string;
}

interface CacheEntry {
  value?: any;
  nextUpdate: number;
}

export default class Cache {
  private store = new Map<string, CacheEntry>();
  private defaultInterval: number;
  private maxEntries: number;

  constructor(options: CacheOptions = {}) {
    this.defaultInterval = options.interval || 30000;
    this.maxEntries = options.maxEntries || 20000;

    this.fetch = this.fetch.bind(this);
  }

  async fetch(options: FetchOptions | string, update: () => any): Promise<any> {
    const now = Date.now();
    const key = typeof options === 'object' ? options.key : options;
    const interval = (typeof options === 'object' && options.interval) || this.defaultInterval;
    const cacheEntry = this.store.get(key);

    if (cacheEntry && now < cacheEntry.nextUpdate) {
      // Move it to the end, so the least recently used entries are dropped first
      this.store.delete(key);
      this.store.set(key, cacheEntry);
      return cacheEntry.value;
    }

    // Use this call's update and don't keep it: it holds the request
    const value = update ? await update() : null;
    this.store.delete(key);
    this.store.set(key, { value, nextUpdate: now + interval });
    while (this.store.size > this.maxEntries) {
      this.store.delete(this.store.keys().next().value as string);
    }
    return value;
  }
}
