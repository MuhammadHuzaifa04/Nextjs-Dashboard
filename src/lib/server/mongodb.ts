import { MongoClient } from 'mongodb';

declare global {
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

const uri = process.env.MONGO_URI;

if (!uri) {
  throw new Error('Missing MONGO_URI environment variable.');
}

const client = new MongoClient(uri);

const clientPromise = global.__mongoClientPromise ?? client.connect();

if (process.env.NODE_ENV !== 'production') {
  global.__mongoClientPromise = clientPromise;
}

export async function getDatabase() {
  const connectedClient = await clientPromise;
  return connectedClient.db();
}
