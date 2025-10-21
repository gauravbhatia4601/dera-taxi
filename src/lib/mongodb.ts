import { Db, MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Missing MONGODB_URI in environment variables");
}

const defaultDbName = process.env.MONGODB_DB ?? "dera_taxi";

interface MongoGlobals {
  _mongoClientPromise?: Promise<MongoClient>;
  _mongoDbPromise?: Promise<Db>;
}

declare global {
  var __mongo__: MongoGlobals | undefined;
}

const getGlobalStore = (): MongoGlobals => {
  if (!globalThis.__mongo__) {
    globalThis.__mongo__ = {};
  }

  return globalThis.__mongo__;
};

const createClientPromise = () => new MongoClient(uri).connect();

export const getMongoClient = (): Promise<MongoClient> => {
  if (process.env.NODE_ENV === "development") {
    const store = getGlobalStore();

    if (!store._mongoClientPromise) {
      store._mongoClientPromise = createClientPromise();
    }

    return store._mongoClientPromise;
  }

  return createClientPromise();
};

export const getDb = (dbName = defaultDbName): Promise<Db> => {
  if (process.env.NODE_ENV === "development") {
    const store = getGlobalStore();

    if (!store._mongoDbPromise) {
      store._mongoDbPromise = getMongoClient().then((client) => client.db(dbName));
    }

    return store._mongoDbPromise;
  }

  return getMongoClient().then((client) => client.db(dbName));
};
