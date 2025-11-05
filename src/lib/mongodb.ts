import { MongoClient, Db, MongoClientOptions } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error("Please add your MongoDB URI to .env.local");
}

const uri = process.env.MONGODB_URI;
const isDevelopment = process.env.NODE_ENV === "development";

// Check if connecting to MongoDB Atlas (mongodb+srv://) or local MongoDB
const isAtlas =
  uri?.startsWith("mongodb+srv://") || uri?.includes("mongodb.net");
const isLocalMongoDB =
  uri?.startsWith("mongodb://") && !uri?.includes("mongodb.net");

// Determine if TLS is required from the URI
const uriRequiresTLS = uri?.includes("tls=true") || uri?.includes("ssl=true");
const isAtlasConnection = uri?.startsWith("mongodb+srv://");

// Build TLS configuration based on connection type
const buildTlsOptions = (): Partial<MongoClientOptions> => {
  // For mongodb+srv:// connections, TLS is handled automatically by the driver
  // DO NOT set ANY TLS options - this can cause the tlsv1 alert internal error
  if (isAtlasConnection) {
    return {}; // Return empty - let MongoDB driver handle TLS automatically
  }

  // For mongodb:// connections to Atlas or other TLS-enabled servers
  if (uriRequiresTLS || (!isLocalMongoDB && uri?.includes("mongodb.net"))) {
    return {
      tls: true,
      tlsAllowInvalidCertificates:
        isDevelopment && process.env.MONGODB_ALLOW_INSECURE_TLS === "true",
      tlsAllowInvalidHostnames:
        isDevelopment && process.env.MONGODB_ALLOW_INSECURE_TLS === "true",
    };
  }

  // For local MongoDB without TLS
  return {};
};

// Build base options without TLS first
const baseOptions: MongoClientOptions = {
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
};

// Build TLS options
const tlsOptions = buildTlsOptions();

// For mongodb+srv://, completely exclude TLS options to let driver handle it
// For other connections, merge TLS options
const options: MongoClientOptions = isAtlasConnection
  ? baseOptions // For SRV, use base options only - no TLS options at all
  : { ...baseOptions, ...tlsOptions }; // For non-SRV, merge TLS options

// Helper function to create connection with better error handling
const createConnection = (): Promise<MongoClient> => {
  const mongoClient = new MongoClient(uri, options);

  return mongoClient.connect().catch((error) => {
    throw error;
  });
};

let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    clientPromise = createConnection();
    globalWithMongo._mongoClientPromise = clientPromise;
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  // In production mode, it's best to not use a global variable.
  clientPromise = createConnection();
}

export default clientPromise;

export const getDb = async (): Promise<Db> => {
  const client = await clientPromise;
  return client.db("chainreaction");
};
