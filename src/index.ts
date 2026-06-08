/**
 * QuickVecIndex - The main vector similarity search index
 * Supports brute-force exact search with multiple distance metrics
 * Designed for simplicity, correctness, and ease of use
 */

import { Vector } from './vector';
import { VectorStore, VectorRecord } from './store';
import {
  DistanceMetric,
  DistanceFunction,
  getDistanceFunction,
  isSimilarityMetric,
} from './distance';

export interface IndexConfigOptions {
  /** Distance metric to use (default: COSINE) */
  metric?: DistanceMetric;
  /** Vector dimension (enforced on insert) */
  dimension?: number;
  /** Whether to auto-normalize vectors on insert (default: false) */
  normalize?: boolean;
  /** Description for this index */
  description?: string;
}

export class IndexConfig {
  metric: DistanceMetric;
  dimension: number;
  normalize: boolean;
  description: string;

  constructor(options: IndexConfigOptions = {}) {
    this.metric = options.metric ?? DistanceMetric.COSINE;
    this.dimension = options.dimension ?? 0;
    this.normalize = options.normalize ?? false;
    this.description = options.description ?? '';
  }
}

export interface SearchResult {
  id: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export class QuickVecIndex {
  private _store: VectorStore;
  private _config: IndexConfig;
  private _distanceFn: DistanceFunction;
  private _isSimilarity: boolean;

  constructor(config?: IndexConfigOptions) {
    this._config = new IndexConfig(config);
    this._store = new VectorStore();
    this._distanceFn = getDistanceFunction(this._config.metric);
    this._isSimilarity = isSimilarityMetric(this._config.metric);
  }

  /** Get the index configuration */
  get config(): Readonly<IndexConfig> {
    return this._config;
  }

  /** Get number of vectors in the index */
  get size(): number {
    return this._store.size;
  }

  /** Get the distance metric used */
  get metric(): DistanceMetric {
    return this._config.metric;
  }

  /** Add a vector to the index */
  add(id: string, vector: Vector | number[], metadata?: Record<string, unknown>): void {
    const vec = vector instanceof Vector ? vector : Vector.from(vector);

    // Check dimension constraint
    if (this._config.dimension > 0 && vec.dimension !== this._config.dimension) {
      throw new Error(
        `Dimension mismatch: index expects ${this._config.dimension}D, got ${vec.dimension}D`
      );
    }

    // Auto-normalize if configured
    const finalVec = this._config.normalize ? vec.normalize() : vec;
    this._store.set(id, finalVec, metadata);
  }

  /** Bulk add vectors */
  addBatch(items: Array<{ id: string; vector: Vector | number[]; metadata?: Record<string, unknown> }>): void {
    for (const item of items) {
      this.add(item.id, item.vector, item.metadata);
    }
  }

  /** Remove a vector by ID */
  remove(id: string): boolean {
    return this._store.delete(id);
  }

  /** Get a vector record by ID */
  get(id: string): VectorRecord | undefined {
    return this._store.get(id);
  }

  /** Check if an ID exists */
  has(id: string): boolean {
    return this._store.has(id);
  }

  /**
   * Search for the k nearest neighbors of a query vector
   * @param query - Query vector (Vector or number array)
   * @param k - Number of results to return (default: 10)
   * @param filter - Optional metadata filter function
   * @returns Array of search results sorted by score (best first)
   */
  search(
    query: Vector | number[],
    k: number = 10,
    filter?: (metadata: Record<string, unknown>, id: string) => boolean
  ): SearchResult[] {
    const q = query instanceof Vector ? query : Vector.from(query);
    const records = filter ? this._store.filter(filter) : this._store.getAll();

    const queryArr = q.toArray();
    const results: SearchResult[] = [];

    for (const record of records) {
      const vecArr = record.vector.toArray();
      const score = this._distanceFn(queryArr, vecArr);
      results.push({
        id: record.id,
        score,
        metadata: record.metadata,
      });
    }

    // Sort: for distance metrics, lower is better; for similarity, higher is better
    if (this._isSimilarity) {
      results.sort((a, b) => b.score - a.score); // Higher score = better
    } else {
      results.sort((a, b) => a.score - b.score); // Lower distance = better
    }

    return results.slice(0, k);
  }

  /**
   * Search with score threshold
   * @param query - Query vector
   * @param threshold - Maximum distance (or minimum similarity for DOT_PRODUCT)
   * @param filter - Optional metadata filter
   */
  searchThreshold(
    query: Vector | number[],
    threshold: number,
    filter?: (metadata: Record<string, unknown>, id: string) => boolean
  ): SearchResult[] {
    const results = this.search(query, this._store.size, filter);
    if (this._isSimilarity) {
      return results.filter(r => r.score >= threshold);
    }
    return results.filter(r => r.score <= threshold);
  }

  /** Get all IDs in the index */
  getIds(): string[] {
    return this._store.ids;
  }

  /** Clear the index */
  clear(): void {
    this._store.clear();
  }

  /** Save index to file */
  async save(filepath: string): Promise<void> {
    const fs = await import('fs');
    const payload = {
      config: {
        metric: this._config.metric,
        dimension: this._config.dimension,
        normalize: this._config.normalize,
        description: this._config.description,
      },
      store: this._store.snapshot(),
    };
    await fs.promises.writeFile(filepath, JSON.stringify(payload), 'utf-8');
  }

  /** Load index from file */
  static async load(filepath: string): Promise<QuickVecIndex> {
    const fs = await import('fs');
    const data = await fs.promises.readFile(filepath, 'utf-8');
    const payload = JSON.parse(data);
    const index = new QuickVecIndex(payload.config);
    index._store.restore(payload.store);
    return index;
  }

  /** Get index statistics */
  stats(): { size: number; dimension: number; metric: string; memoryEstimate: string } {
    const recordCount = this._store.size;
    const dim = this._store.dimension || this._config.dimension;
    // Rough memory estimate: each float64 = 8 bytes, plus overhead
    const bytesPerVector = dim * 8;
    const totalBytes = recordCount * bytesPerVector;
    const formatBytes = (b: number): string => {
      if (b < 1024) return `${b} B`;
      if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
      return `${(b / (1024 * 1024)).toFixed(1)} MB`;
    };
    return {
      size: recordCount,
      dimension: dim,
      metric: this._config.metric,
      memoryEstimate: formatBytes(totalBytes),
    };
  }
}
