import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ override: false });

const SECRET_URI_KEYS = [
  'MONGODB_URI',
  'MONGO_URI',
  'MONGODB_URL',
  'MONGO_URL',
  'DATABASE_URL',
  'MONGODB_CONNECTION_STRING',
] as const;

function stripSurroundingQuotes(value?: string): string {
  if (!value) return '';
  let cleaned = value.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

function isValidMongoUri(uri: string): boolean {
  if (!uri) return false;
  if (!/^mongodb(\+srv)?:\/\//i.test(uri)) return false;
  if (uri === 'mongodb+srv://...' || uri.includes('placeholder')) return false;
  return true;
}

function extractDbNameFromUri(uri: string): string | null {
  try {
    const withoutQuery = uri.split('?')[0];
    const match = withoutQuery.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^/]+)$/i);
    if (match && match[1]) {
      return decodeURIComponent(match[1].trim());
    }
  } catch {
    // ignore parse errors
  }
  return null;
}

function sanitizeDbError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err || 'Unknown database error');
  // Redact any embedded credentials in URLs if present
  return msg.replace(/mongodb(?:\+srv)?:\/\/[^@\s]+@/gi, 'mongodb://***@').slice(0, 240);
}

export interface DbResolvedConfig {
  uri: string;
  dbName: string;
  sourceKey: string | null;
  configured: boolean;
  isProductionRuntime: boolean;
}

export function resolveMongoConfig(): DbResolvedConfig {
  // Re-load .env lazily without overriding runtime Secrets injected into process.env
  dotenv.config({ override: false });

  const isProductionRuntime =
    process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  let foundUri = '';
  let sourceKey: string | null = null;

  for (const key of SECRET_URI_KEYS) {
    const candidate = stripSurroundingQuotes(process.env[key]);
    if (isValidMongoUri(candidate)) {
      foundUri = candidate;
      sourceKey = key;
      break;
    }
  }

  const explicitDbName = stripSurroundingQuotes(process.env.MONGODB_DB_NAME);
  const uriDbName = foundUri ? extractDbNameFromUri(foundUri) : null;
  const dbName = explicitDbName || uriDbName || 'guyubrukun';

  const effectiveUri =
    foundUri || (isProductionRuntime ? '' : 'mongodb://127.0.0.1:27017/guyubrukun');

  return {
    uri: effectiveUri,
    dbName,
    sourceKey: sourceKey || (effectiveUri ? 'LOCAL_DEV_DEFAULT' : null),
    configured: Boolean(foundUri),
    isProductionRuntime,
  };
}

/**
 * Global interface for Mongoose cache on Node.js global object
 * Crucial for Serverless / Cloud Run containers to reuse connections cleanly.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  lastError: string | null;
  lastConnectedAt: string | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
  lastError: null,
  lastConnectedAt: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export function getDbConfigStatus() {
  const cfg = resolveMongoConfig();
  const readyState = mongoose.connection.readyState;
  return {
    configured: cfg.configured,
    sourceKey: cfg.sourceKey,
    dbName: mongoose.connection.db?.databaseName || cfg.dbName,
    readyState,
    isConnected: readyState === 1,
    lastError: readyState === 1 ? null : cached.lastError,
    lastConnectedAt: cached.lastConnectedAt,
  };
}

/**
 * Optimized MongoDB Connection with Connection Caching & Secrets Resolution
 */
export async function connectDB(): Promise<typeof mongoose> {
  const cfg = resolveMongoConfig();

  if (!cfg.uri) {
    const errMsg =
      '[MongoDB Config] Secret MONGODB_URI belum dikonfigurasi pada environment/Secrets.';
    cached.lastError = errMsg;
    throw new Error(errMsg);
  }

  // 1. If connection already active, reuse existing connection immediately
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // 2. If connection is already establishing, wait for the pending promise
  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      dbName: cfg.dbName,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 1,
      retryWrites: true,
      retryReads: true,
      autoIndex: process.env.NODE_ENV !== 'production',
    };

    cached.promise = mongoose
      .connect(cfg.uri, opts)
      .then((mongooseInstance) => {
        const activeDb = mongooseInstance.connection.db?.databaseName || cfg.dbName;
        cached.lastError = null;
        cached.lastConnectedAt = new Date().toISOString();
        console.log(
          `[MongoDB] Connected via ${cfg.sourceKey || 'ENV'} to database '${activeDb}'.`
        );
        return mongooseInstance;
      })
      .catch((err) => {
        cached.lastError = sanitizeDbError(err);
        console.error('[MongoDB] Connection initialization error:', cached.lastError);
        cached.promise = null;
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (e) {
    cached.lastError = sanitizeDbError(e);
    cached.promise = null;
    throw e;
  }
}

export default connectDB;
