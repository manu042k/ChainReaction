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
  // For mongodb+srv:// connections, TLS is automatic and required
  // Do NOT set tls: true explicitly as it can cause conflicts
  if (isAtlasConnection) {
    return {
      // Atlas handles TLS automatically, but we can configure validation
      tlsAllowInvalidCertificates: false,
      tlsAllowInvalidHostnames: false,
    };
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
  // Apply TLS configuration
  ...buildTlsOptions(),
};

// Helper function to create connection with better error handling
const createConnection = (): Promise<MongoClient> => {
  const mongoClient = new MongoClient(uri, options);

  return mongoClient.connect().catch((error) => {
    // Provide helpful error messages for common TLS/SSL issues
    if (
      error.message?.includes("SSL") ||
      error.message?.includes("TLS") ||
      error.message?.includes("tlsv1")
    ) {
      console.error("MongoDB TLS/SSL Connection Error:");
      console.error("  Error:", error.message);
      console.error(
        "  Connection URI format:",
        isAtlasConnection ? "mongodb+srv:// (Atlas)" : "mongodb://"
      );
      console.error(
        "  TLS Options:",
        JSON.stringify(buildTlsOptions(), null, 2)
      );
      console.error("\n  Troubleshooting:");
      console.error("    1. Verify your MongoDB URI is correct");
      console.error("    2. For Atlas: Ensure your IP is whitelisted");
      console.error(
        "    3. For self-signed certs: Set MONGODB_ALLOW_INSECURE_TLS=true in development"
      );
      console.error(
        "    4. Check Node.js version (requires >= 18 for TLS 1.2+)"
      );
    }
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
