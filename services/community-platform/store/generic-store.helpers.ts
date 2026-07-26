/**
 * Generic in-memory store helper for community repositories.
 */

export function createGenericStore<T extends { id: string }>() {
  const map = new Map<string, T>();

  return {
    save(entity: T): Promise<T> {
      map.set(entity.id, { ...entity });
      return Promise.resolve({ ...entity });
    },
    findById(id: string): Promise<T | null> {
      const item = map.get(id);
      return Promise.resolve(item ? { ...item } : null);
    },
    findOne(predicate: (item: T) => boolean): Promise<T | null> {
      const item = Array.from(map.values()).find(predicate);
      return Promise.resolve(item ? { ...item } : null);
    },
    listAll(): T[] {
      return Array.from(map.values()).map((item) => ({ ...item }));
    },
    filter(predicate: (item: T) => boolean): T[] {
      return this.listAll().filter(predicate);
    },
    delete(id: string): Promise<boolean> {
      return Promise.resolve(map.delete(id));
    },
  };
}
