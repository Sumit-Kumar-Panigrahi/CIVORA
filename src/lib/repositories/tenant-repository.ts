import "server-only";
import {
  ObjectId,
  type ClientSession,
  type Collection,
  type Db,
  type Document,
  type Filter,
  type OptionalUnlessRequiredId,
  type Sort,
  type UpdateFilter,
} from "mongodb";
import type { AuthContext } from "@/lib/auth/context";
import { getCollection, type CollectionName } from "@/lib/db/collections";
import { ForbiddenError } from "@/lib/errors";

export interface TenantDocument extends Document {
  _id: ObjectId;
  institutionId: ObjectId;
  createdAt: Date;
  updatedAt?: Date;
}

function assertValidTenantContext(ctx: Pick<AuthContext, "institutionId">): ObjectId {
  if (!ctx || !(ctx.institutionId instanceof ObjectId)) {
    throw new ForbiddenError(
      "Valid tenant institutionId is required for repository operations."
    );
  }
  return ctx.institutionId;
}

/**
 * Base repository that structurally enforces institutionId scoping on every
 * MongoDB query, update, and aggregation pipeline.
 */
export class TenantRepository<T extends TenantDocument> {
  protected readonly collectionName: CollectionName;
  protected readonly ctx: Pick<AuthContext, "institutionId" | "dbName">;
  protected readonly dbOverride?: Db;

  constructor(
    collectionName: CollectionName,
    ctx: Pick<AuthContext, "institutionId" | "dbName">,
    dbOverride?: Db
  ) {
    assertValidTenantContext(ctx);
    this.collectionName = collectionName;
    this.ctx = ctx;
    this.dbOverride = dbOverride;
  }

  protected async col(): Promise<Collection<T>> {
    if (this.dbOverride) {
      return this.dbOverride.collection<T>(this.collectionName);
    }
    return getCollection<T>(this.collectionName, this.ctx.dbName);
  }

  protected scopeFilter(filter: Filter<T> = {}): Filter<T> {
    const institutionId = assertValidTenantContext(this.ctx);
    return {
      ...filter,
      institutionId,
    } as Filter<T>;
  }

  public async findMany(
    filter: Filter<T> = {},
    options?: { sort?: Sort; limit?: number; skip?: number; session?: ClientSession }
  ): Promise<T[]> {
    const col = await this.col();
    let cursor = col.find(this.scopeFilter(filter), {
      session: options?.session,
    });
    if (options?.sort) cursor = cursor.sort(options.sort);
    if (options?.skip !== undefined) cursor = cursor.skip(options.skip);
    if (options?.limit !== undefined) cursor = cursor.limit(options.limit);
    return cursor.toArray() as Promise<T[]>;
  }

  public async findOne(
    filter: Filter<T>,
    session?: ClientSession
  ): Promise<T | null> {
    const col = await this.col();
    return col.findOne(this.scopeFilter(filter), {
      session,
    }) as Promise<T | null>;
  }

  public async findById(id: ObjectId, session?: ClientSession): Promise<T | null> {
    return this.findOne({ _id: id } as Filter<T>, session);
  }

  public async count(filter: Filter<T> = {}): Promise<number> {
    const col = await this.col();
    return col.countDocuments(this.scopeFilter(filter));
  }

  public async insertOne(
    doc: Omit<T, "_id" | "institutionId" | "createdAt"> & {
      createdAt?: Date;
    },
    session?: ClientSession
  ): Promise<T & { _id: ObjectId }> {
    const col = await this.col();
    const institutionId = assertValidTenantContext(this.ctx);
    const now = new Date();
    const payload = {
      ...doc,
      institutionId,
      createdAt: doc.createdAt ?? now,
    } as OptionalUnlessRequiredId<T>;

    const result = await col.insertOne(payload, { session });
    return {
      ...(payload as object),
      _id: result.insertedId,
    } as unknown as T & { _id: ObjectId };
  }

  public async updateOneById(
    id: ObjectId,
    update: UpdateFilter<T>,
    session?: ClientSession
  ): Promise<boolean> {
    const col = await this.col();
    const result = await col.updateOne(
      this.scopeFilter({ _id: id } as Filter<T>),
      update,
      { session }
    );
    return result.matchedCount > 0;
  }

  public async aggregate<R extends Document = Document>(
    pipeline: Document[]
  ): Promise<R[]> {
    const col = await this.col();
    const institutionId = assertValidTenantContext(this.ctx);
    const scopedPipeline = [{ $match: { institutionId } }, ...pipeline];
    return col.aggregate<R>(scopedPipeline).toArray();
  }
}

/**
 * Append-only repository for immutable ledger collections (e.g., audit_logs).
 * Intentionally exposes no update or delete methods.
 */
export class AppendOnlyTenantRepository<T extends TenantDocument> {
  private readonly inner: TenantRepository<T>;

  constructor(
    collectionName: CollectionName,
    ctx: Pick<AuthContext, "institutionId" | "dbName">,
    dbOverride?: Db
  ) {
    this.inner = new TenantRepository<T>(collectionName, ctx, dbOverride);
  }

  public insertOne(
    doc: Omit<T, "_id" | "institutionId" | "createdAt"> & {
      createdAt?: Date;
    },
    session?: ClientSession
  ) {
    return this.inner.insertOne(doc, session);
  }

  public findMany(
    filter: Filter<T> = {},
    options?: { sort?: Sort; limit?: number; skip?: number }
  ) {
    return this.inner.findMany(filter, options);
  }

  public count(filter: Filter<T> = {}) {
    return this.inner.count(filter);
  }
}
