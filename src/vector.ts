/**
 * Vector - Immutable vector representation with utility operations
 * Supports float32/float64 arrays with dimension validation
 */

export class Vector {
  private readonly _data: Float64Array;
  private readonly _dimension: number;

  constructor(data: number[] | Float64Array) {
    const arr = data instanceof Float64Array ? data : new Float64Array(data);
    if (arr.length === 0) {
      throw new Error('Vector dimension must be greater than 0');
    }
    this._data = arr;
    this._dimension = arr.length;
  }

  /** Get the dimension of this vector */
  get dimension(): number {
    return this._dimension;
  }

  /** Get raw Float64Array data (read-only copy) */
  get data(): Float64Array {
    return new Float64Array(this._data);
  }

  /** Get value at specific index */
  get(i: number): number {
    if (i < 0 || i >= this._dimension) {
      throw new RangeError(`Index ${i} out of bounds [0, ${this._dimension})`);
    }
    return this._data[i];
  }

  /** Create a vector from an array of numbers */
  static from(values: number[]): Vector {
    return new Vector(values);
  }

  /** Create a zero vector of given dimension */
  static zeros(dimension: number): Vector {
    return new Vector(new Float64Array(dimension));
  }

  /** Create a random unit vector (for testing) */
  static random(dimension: number): Vector {
    const data = new Float64Array(dimension);
    for (let i = 0; i < dimension; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    // Normalize to unit length
    let norm = 0;
    for (let i = 0; i < dimension; i++) {
      norm += data[i] * data[i];
    }
    norm = Math.sqrt(norm);
    if (norm > 0) {
      for (let i = 0; i < dimension; i++) {
        data[i] /= norm;
      }
    }
    return new Vector(data);
  }

  /** Compute dot product with another vector */
  dot(other: Vector): number {
    this._checkDimension(other);
    let result = 0;
    for (let i = 0; i < this._dimension; i++) {
      result += this._data[i] * other._data[i];
    }
    return result;
  }

  /** Compute Euclidean norm (L2) */
  norm(): number {
    let sum = 0;
    for (let i = 0; i < this._dimension; i++) {
      sum += this._data[i] * this._data[i];
    }
    return Math.sqrt(sum);
  }

  /** Normalize to unit vector */
  normalize(): Vector {
    const n = this.norm();
    if (n === 0) return Vector.zeros(this._dimension);
    const data = new Float64Array(this._dimension);
    for (let i = 0; i < this._dimension; i++) {
      data[i] = this._data[i] / n;
    }
    return new Vector(data);
  }

  /** Add another vector */
  add(other: Vector): Vector {
    this._checkDimension(other);
    const data = new Float64Array(this._dimension);
    for (let i = 0; i < this._dimension; i++) {
      data[i] = this._data[i] + other._data[i];
    }
    return new Vector(data);
  }

  /** Subtract another vector */
  sub(other: Vector): Vector {
    this._checkDimension(other);
    const data = new Float64Array(this._dimension);
    for (let i = 0; i < this._dimension; i++) {
      data[i] = this._data[i] - other._data[i];
    }
    return new Vector(data);
  }

  /** Scalar multiplication */
  scale(scalar: number): Vector {
    const data = new Float64Array(this._dimension);
    for (let i = 0; i < this._dimension; i++) {
      data[i] = this._data[i] * scalar;
    }
    return new Vector(data);
  }

  /** Convert to plain number array */
  toArray(): number[] {
    return Array.from(this._data);
  }

  /** Serialize to JSON-safe format */
  toJSON(): number[] {
    return this.toArray();
  }

  /** Deserialize from JSON */
  static fromJSON(data: number[]): Vector {
    return new Vector(data);
  }

  /** Convert to compact binary buffer */
  toBuffer(): Buffer {
    return Buffer.from(this._data.buffer);
  }

  /** Deserialize from binary buffer */
  static fromBuffer(buffer: Buffer, dimension: number): Vector {
    const data = new Float64Array(buffer.buffer, buffer.byteOffset, dimension);
    return new Vector(data);
  }

  /** String representation */
  toString(): string {
    const maxShow = 8;
    const vals = this._dimension <= maxShow
      ? this.toArray().map(v => v.toFixed(4)).join(', ')
      : this.toArray().slice(0, maxShow).map(v => v.toFixed(4)).join(', ') + ', ...';
    return `Vector(${this._dimension})[${vals}]`;
  }

  private _checkDimension(other: Vector): void {
    if (this._dimension !== other._dimension) {
      throw new Error(
        `Dimension mismatch: ${this._dimension} vs ${other._dimension}`
      );
    }
  }
}
