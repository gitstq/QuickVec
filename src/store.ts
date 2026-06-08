/**
 * VectorStore - In-memory vector storage with metadata support
 * Handles persistence to disk and bulk operations
 */

import { Vector } from './vector';

export interface VectorRecord {
  id: string;
  vector: Vector;
  metadata?: Record<string, unknown>;
}

export interface StoreSnapshot {
  version: string;
  dimension: number;
  count: number;
  records: Array<{
    id: string;
    vector: number[];
    metadata?: Record<string, unknown>;
  }>;
}

export class VectorStore {
  private _records: Map<string, VectorRecord> = new Map();
  private _dimension: number = 0;

  /** Number of stored vectors */
  get size(): number {
    return this._records.size;
  }

  /** Dimension of stored vectors (0 if empty) */
  get dimension(): number {
    return this._dimension;
  }

  /** Get all record IDs */
  get ids(): string[] {
    return Array.from(this._records.keys());
  }

  /** Add or update a vector record */
  set(id: string, vector: Vector, metadata?: Record<string, unknown>): void {
    if (this._dimension === 0) {
      this._dimension = vector.dimension;
    } else if (vector.dimension !== this._dimension) {
      throw new Error(
        `Dimension mismatch: store has ${this._dimension}D, got ${vector.dimension}D`
      );
    }
    this._records.set(id, { id, vector, metadata: { ...metadata } });
  }

  /** Get a vector record by ID */
  get(id: string): VectorRecord | undefined {
    return this._records.get(id);
  }

  /** Check if a record exists */
  has(id: string): boolean {
    return this._records.has(id);
  }

  /** Remove a vector record */
  delete(id: string): boolean {
    const deleted = this._records.delete(id);
    if (deleted && this._records.size === 0) {
      this._dimension = 0;
    }
    return deleted;
  }

  /** Get all vector records */
  getAll(): VectorRecord[] {
    return Array.from(this._records.values());
  }

  /** Get all vectors as number arrays (optimized for batch computation) */
  getAllVectors(): number[][] {
    return Array.from(this._records.values()).map(r => r.vector.toArray());
  }

  /** Bulk add vectors */
  addBatch(records: Array<{ id: string; vector: Vector; metadata?: Record<string, unknown> }>): void {
    for (const record of records) {
      this.set(record.id, record.vector, record.metadata);
    }
  }

  /** Clear all records */
  clear(): void {
    this._records.clear();
    this._dimension = 0;
  }

  /** Filter records by metadata */
  filter(predicate: (metadata: Record<string, unknown>, id: string) => boolean): VectorRecord[] {
    return Array.from(this._records.values()).filter(
      r => predicate(r.metadata || {}, r.id)
    );
  }

  /** Export store to serializable snapshot */
  snapshot(): StoreSnapshot {
    return {
      version: '1.0.0',
      dimension: this._dimension,
      count: this._records.size,
      records: Array.from(this._records.values()).map(r => ({
        id: r.id,
        vector: r.vector.toJSON(),
        metadata: r.metadata,
      })),
    };
  }

  /** Import store from snapshot */
  restore(snapshot: StoreSnapshot): void {
    this.clear();
    this._dimension = snapshot.dimension;
    for (const record of snapshot.records) {
      const vector = Vector.fromJSON(record.vector);
      this._records.set(record.id, {
        id: record.id,
        vector,
        metadata: record.metadata,
      });
    }
  }

  /** Save store to JSON file */
  async saveToFile(filepath: string): Promise<void> {
    const fs = await import('fs');
    const data = JSON.stringify(this.snapshot(), null, 2);
    await fs.promises.writeFile(filepath, data, 'utf-8');
  }

  /** Load store from JSON file */
  static async loadFromFile(filepath: string): Promise<VectorStore> {
    const fs = await import('fs');
    const data = await fs.promises.readFile(filepath, 'utf-8');
    const snapshot: StoreSnapshot = JSON.parse(data);
    const store = new VectorStore();
    store.restore(snapshot);
    return store;
  }
}
