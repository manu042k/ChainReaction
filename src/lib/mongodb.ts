import { MongoClient, Db, MongoClientOptions } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error("Please add your MongoDB URI to .env.local");
}

const uri = process.env.MONGODB_URI;
// Check if connecting to MongoDB Atlas (mongodb+srv://) or local MongoDB
const isAtlas =
  uri?.startsWith("mongodb+srv://") || uri?.includes("mongodb.net");

const options: MongoClientOptions = {
  // Connection pool options
  maxPoolSize: 10,
  minPoolSize: 2,
  // Server selection timeout (increased for better reliability)
  serverSelectionTimeoutMS: 10000,
  // Socket timeout
  socketTimeoutMS: 45000,
  // Connection timeout
  connectTimeoutMS: 10000,
  // Retry configuration
  retryWrites: true,
  retryReads: true,
  // TLS/SSL configuration
  // Note: mongodb+srv:// URIs automatically use TLS, so we don't need to set it explicitly
  // Only set TLS options for non-SRV connections that require TLS
  ...(uri?.startsWith("mongodb://") &&
    uri?.includes("mongodb.net") && {
      tls: true,
      tlsAllowInvalidCertificates: false,
      tlsAllowInvalidHostnames: false,
    }),
};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;

export const getDb = async (): Promise<Db> => {
  const client = await clientPromise;
  return client.db("chainreaction");
};
