import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "pixelmart";

if (!uri) {
    throw new Error("FATAL: MONGODB_URI is missing in environment variables.");
}

// Reuse singleton client across Next.js HMR and warm Vercel serverless invocations
const globalForMongo = globalThis as unknown as {
    _mongoClient?: MongoClient;
    _mongoConnectPromise?: Promise<MongoClient> | null;
};

const client =
    globalForMongo._mongoClient ??
    new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
    });

globalForMongo._mongoClient = client;

export async function ensureMongoConnected(): Promise<MongoClient> {
    if (!globalForMongo._mongoConnectPromise) {
        globalForMongo._mongoConnectPromise = client.connect().catch((err) => {
            globalForMongo._mongoConnectPromise = null;
            throw err;
        });
    }
    return globalForMongo._mongoConnectPromise;
}

export const db: Db = client.db(dbName);
export default client;
