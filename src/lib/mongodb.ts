import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "pixelmart";

if (!uri) {
    throw new Error("FATAL: MONGODB_URI is missing in .env.local");
}

// Reuse client across Next.js hot-reloads in development
const globalForMongo = globalThis as unknown as {
    _mongoClient?: MongoClient;
};

const client = globalForMongo._mongoClient ?? new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
    globalForMongo._mongoClient = client;
}

export const db: Db = client.db(dbName);
export default client;