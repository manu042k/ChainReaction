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
  // Log connection details for debugging (only show URI format, not credentials)
  const uriPreview = uri.replace(/:[^:@]+@/, ":****@"); // Hide password
  console.log("[MongoDB] Connecting...");
  console.log(
    "[MongoDB] URI format:",
    isAtlasConnection ? "mongodb+srv:// (Atlas)" : "mongodb://"
  );
  console.log("[MongoDB] URI preview:", uriPreview);
  console.log(
    "[MongoDB] Connection options:",
    JSON.stringify(
      {
        ...options,
        // Don't log sensitive info, just show what we're using
        maxPoolSize: options.maxPoolSize,
        serverSelectionTimeoutMS: options.serverSelectionTimeoutMS,
        tls: (options as any).tls,
        tlsAllowInvalidCertificates: (options as any)
          .tlsAllowInvalidCertificates,
        tlsAllowInvalidHostnames: (options as any).tlsAllowInvalidHostnames,
      },
      null,
      2
    )
  );

  const mongoClient = new MongoClient(uri, options);

  return mongoClient.connect().catch((error) => {
    // Provide helpful error messages for common TLS/SSL issues
    const isTlsError =
      error.message?.includes("SSL") ||
      error.message?.includes("TLS") ||
      error.message?.includes("tlsv1") ||
      error.cause?.message?.includes("SSL") ||
      error.cause?.message?.includes("TLS") ||
      error.cause?.message?.includes("tlsv1");

    if (isTlsError) {
      console.error("\n==========================================");
      console.error("MongoDB TLS/SSL Connection Error:");
      console.error("==========================================");
      console.error("Error:", error.message);
      if (error.cause) {
        console.error("Cause:", error.cause.message);
      }
      console.error(
        "Connection type:",
        isAtlasConnection ? "mongodb+srv:// (Atlas)" : "mongodb://"
      );
      console.error("TLS Options:", JSON.stringify(tlsOptions, null, 2));
      console.error("\nTroubleshooting steps:");
      console.error("  1. Verify your MongoDB URI is correct");
      console.error(
        "  2. For Atlas: Ensure your IP is whitelisted in Atlas Network Access"
      );
      console.error(
        "  3. Check Node.js version: node -v (requires >= 18 for TLS 1.2+)"
      );
      console.error("  4. Try removing any tls=true or ssl=true from your URI");
      console.error(
        "  5. For self-signed certs (dev only): Set MONGODB_ALLOW_INSECURE_TLS=true"
      );
      console.error(
        "  6. Check if your network/firewall is blocking TLS connections"
      );
      console.error("==========================================\n");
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
