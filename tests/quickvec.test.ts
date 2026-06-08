/**
 * QuickVec - Unit Tests
 */

import { Vector } from '../src/vector';
import { VectorStore } from '../src/store';
import { QuickVecIndex } from '../src/index';
import {
  cosineDistance,
  euclideanDistance,
  dotProductSimilarity,
  manhattanDistance,
  hammingDistance,
  DistanceMetric,
} from '../src/distance';

describe('Vector', () => {
  test('creates vector from array', () => {
    const v = Vector.from([1, 2, 3]);
    expect(v.dimension).toBe(3);
    expect(v.get(0)).toBe(1);
    expect(v.get(1)).toBe(2);
    expect(v.get(2)).toBe(3);
  });

  test('creates zero vector', () => {
    const v = Vector.zeros(5);
    expect(v.dimension).toBe(5);
    expect(v.norm()).toBe(0);
  });

  test('creates random unit vector', () => {
    const v = Vector.random(128);
    expect(v.dimension).toBe(128);
    expect(Math.abs(v.norm() - 1)).toBeLessThan(0.0001);
  });

  test('computes dot product', () => {
    const a = Vector.from([1, 2, 3]);
    const b = Vector.from([4, 5, 6]);
    expect(a.dot(b)).toBe(32);
  });

  test('computes norm', () => {
    const v = Vector.from([3, 4]);
    expect(v.norm()).toBe(5);
  });

  test('normalizes vector', () => {
    const v = Vector.from([3, 4]).normalize();
    expect(Math.abs(v.norm() - 1)).toBeLessThan(0.0001);
  });

  test('add and subtract vectors', () => {
    const a = Vector.from([1, 2, 3]);
    const b = Vector.from([4, 5, 6]);
    const sum = a.add(b);
    const diff = a.sub(b);
    expect(sum.toArray()).toEqual([5, 7, 9]);
    expect(diff.toArray()).toEqual([-3, -3, -3]);
  });

  test('scale vector', () => {
    const v = Vector.from([1, 2, 3]).scale(2);
    expect(v.toArray()).toEqual([2, 4, 6]);
  });

  test('serializes to/from JSON', () => {
    const v = Vector.from([1.5, 2.5, 3.5]);
    const json = v.toJSON();
    const restored = Vector.fromJSON(json);
    expect(restored.toArray()).toEqual(v.toArray());
  });

  test('throws on empty vector', () => {
    expect(() => Vector.from([])).toThrow();
  });

  test('throws on dimension mismatch', () => {
    const a = Vector.from([1, 2]);
    const b = Vector.from([1, 2, 3]);
    expect(() => a.dot(b)).toThrow();
  });

  test('throws on out-of-bounds access', () => {
    const v = Vector.from([1, 2]);
    expect(() => v.get(5)).toThrow();
  });
});

describe('Distance Functions', () => {
  test('cosine distance of identical vectors is 0', () => {
    const a = [1, 2, 3];
    expect(cosineDistance(a, a)).toBeCloseTo(0, 10);
  });

  test('cosine distance of orthogonal vectors is 1', () => {
    const a = [1, 0];
    const b = [0, 1];
    expect(cosineDistance(a, b)).toBeCloseTo(1, 10);
  });

  test('euclidean distance', () => {
    const a = [0, 0];
    const b = [3, 4];
    expect(euclideanDistance(a, b)).toBeCloseTo(5, 10);
  });

  test('dot product', () => {
    const a = [1, 2, 3];
    const b = [4, 5, 6];
    expect(dotProductSimilarity(a, b)).toBe(32);
  });

  test('manhattan distance', () => {
    const a = [1, 2, 3];
    const b = [4, 0, 3];
    // |1-4| + |2-0| + |3-3| = 3 + 2 + 0 = 5
    expect(manhattanDistance(a, b)).toBe(5);
  });

  test('hamming distance', () => {
    const a = [1, -1, 1, 1];
    const b = [1, 1, -1, 1];
    expect(hammingDistance(a, b)).toBe(2);
  });
});

describe('VectorStore', () => {
  test('stores and retrieves vectors', () => {
    const store = new VectorStore();
    const v = Vector.from([1, 2, 3]);
    store.set('test', v, { label: 'hello' });
    const record = store.get('test');
    expect(record).toBeDefined();
    expect(record!.id).toBe('test');
    expect(record!.metadata).toEqual({ label: 'hello' });
  });

  test('reports correct size', () => {
    const store = new VectorStore();
    expect(store.size).toBe(0);
    store.set('a', Vector.from([1, 2]));
    store.set('b', Vector.from([3, 4]));
    expect(store.size).toBe(2);
  });

  test('deletes vectors', () => {
    const store = new VectorStore();
    store.set('a', Vector.from([1, 2]));
    expect(store.delete('a')).toBe(true);
    expect(store.has('a')).toBe(false);
  });

  test('enforces dimension consistency', () => {
    const store = new VectorStore();
    store.set('a', Vector.from([1, 2]));
    expect(() => store.set('b', Vector.from([1, 2, 3]))).toThrow();
  });

  test('bulk add', () => {
    const store = new VectorStore();
    store.addBatch([
      { id: 'a', vector: Vector.from([1, 2]) },
      { id: 'b', vector: Vector.from([3, 4]) },
    ]);
    expect(store.size).toBe(2);
  });

  test('snapshot and restore', () => {
    const store = new VectorStore();
    store.set('a', Vector.from([1, 2]), { x: 1 });
    const snapshot = store.snapshot();
    const store2 = new VectorStore();
    store2.restore(snapshot);
    expect(store2.size).toBe(1);
    expect(store2.get('a')!.metadata).toEqual({ x: 1 });
  });

  test('filter by metadata', () => {
    const store = new VectorStore();
    store.set('a', Vector.from([1, 2]), { category: 'fruit' });
    store.set('b', Vector.from([3, 4]), { category: 'animal' });
    store.set('c', Vector.from([5, 6]), { category: 'fruit' });
    const filtered = store.filter(m => m.category === 'fruit');
    expect(filtered.length).toBe(2);
  });
});

describe('QuickVecIndex', () => {
  test('creates index with default config', () => {
    const index = new QuickVecIndex();
    expect(index.size).toBe(0);
    expect(index.metric).toBe(DistanceMetric.COSINE);
  });

  test('adds and searches vectors', () => {
    const index = new QuickVecIndex({ metric: DistanceMetric.COSINE });
    index.add('a', [1, 0, 0]);
    index.add('b', [0, 1, 0]);
    index.add('c', [0.99, 0.1, 0]);

    const results = index.search([1, 0, 0], 2);
    expect(results[0].id).toBe('a');
    expect(results.length).toBe(2);
  });

  test('search with metadata filter', () => {
    const index = new QuickVecIndex();
    index.add('a', [1, 0], { cat: 'x' });
    index.add('b', [0, 1], { cat: 'y' });
    index.add('c', [0.9, 0.1], { cat: 'x' });

    const results = index.search([1, 0], 10, (m) => m.cat === 'x');
    expect(results.length).toBe(2);
  });

  test('removes vectors', () => {
    const index = new QuickVecIndex();
    index.add('a', [1, 2]);
    expect(index.remove('a')).toBe(true);
    expect(index.size).toBe(0);
  });

  test('enforces dimension constraint', () => {
    const index = new QuickVecIndex({ dimension: 3 });
    index.add('a', [1, 2, 3]);
    expect(() => index.add('b', [1, 2])).toThrow();
  });

  test('auto-normalize option', () => {
    const index = new QuickVecIndex({ normalize: true });
    index.add('a', [3, 4]);
    const record = index.get('a')!;
    expect(Math.abs(record.vector.norm() - 1)).toBeLessThan(0.0001);
  });

  test('search with euclidean metric', () => {
    const index = new QuickVecIndex({ metric: DistanceMetric.EUCLIDEAN });
    index.add('a', [0, 0]);
    index.add('b', [3, 4]);
    index.add('c', [10, 10]);

    const results = index.search([0, 0], 2);
    expect(results[0].id).toBe('a');
    expect(results[0].score).toBeCloseTo(0, 5);
  });

  test('search threshold', () => {
    const index = new QuickVecIndex({ metric: DistanceMetric.COSINE });
    index.add('a', [1, 0, 0]);
    index.add('b', [0, 1, 0]);
    index.add('c', [0, 0, 1]);

    const results = index.searchThreshold([1, 0, 0], 0.5);
    expect(results.length).toBeLessThanOrEqual(2);
  });

  test('stats', () => {
    const index = new QuickVecIndex({ dimension: 128 });
    for (let i = 0; i < 100; i++) {
      index.add(`v${i}`, new Array(128).fill(0).map(() => Math.random()));
    }
    const stats = index.stats();
    expect(stats.size).toBe(100);
    expect(stats.dimension).toBe(128);
  });

  test('clear index', () => {
    const index = new QuickVecIndex();
    index.add('a', [1, 2]);
    index.clear();
    expect(index.size).toBe(0);
  });
});
