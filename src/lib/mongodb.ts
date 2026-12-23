/**
 * The one MongoDB client this app runs on; Better Auth is its only user.
 * Server-only. One per process, cached on `globalThis` so hot reloads and
 * repeated module evaluation do not open more. Never closed per request.
 */

import { attachDatabasePool } from "@vercel/functions";
import { MongoClient } from "mongodb";

// The fallback keeps `next build` working before env vars are configured.
const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/grabit";

function createClient(): MongoClient {
  const client = new MongoClient(uri, {
    maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE) || 10,
    // Short on Vercel so idle sockets are gone before an instance is
    // suspended; longer on a persistent server to avoid needless reconnects.
    maxIdleTimeMS: process.env.VERCEL ? 5_000 : 60_000,
    // Long enough to ride out an Atlas primary election.
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
    waitQueueTimeoutMS: 10_000,
  });
  // Keeps a Vercel instance awake until its idle connections are released.
  attachDatabasePool(client);
  return client;
}

const globalForMongo = globalThis as { __grabitMongoClient?: MongoClient };

export const mongoClient = (globalForMongo.__grabitMongoClient ??=
  createClient());

export const mongoDb = mongoClient.db(process.env.MONGODB_DB_NAME || "grabit");

/**
 * Better Auth builds its indexes as soon as it is imported. Each build waits
 * for the managed connection, so that a failure is one the adapter retries on
 * the next operation. Left to connect by themselves, some would fail with
 * "Topology is closed" and not be tried again until a restart.
 */
const openCollection = mongoDb.collection.bind(mongoDb);
mongoDb.collection = ((...args: Parameters<typeof openCollection>) => {
  const collection = openCollection(...args);
  const createIndex = collection.createIndex.bind(collection);
  collection.createIndex = (async (...index: Parameters<typeof createIndex>) => {
    await connectMongo();
    return createIndex(...index);
  }) as typeof collection.createIndex;
  return collection;
}) as typeof mongoDb.collection;

/**
 * Await this before querying. It returns at once while connected, is shared by
 * concurrent callers and, unlike the driver's own automatic connect, starts
 * over after a failed attempt. Without it, one failed first connection leaves
 * every later query failing with "Topology is closed" until a restart.
 */
export async function connectMongo(): Promise<void> {
  await mongoClient.connect();
}
