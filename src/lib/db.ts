import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb+srv://priyanshushukla138_db_user:a3K9ovp2t7sLmsEY@crmvercel.qscg5m8.mongodb.net/?appName=Crmvercel";

type CachedConnection = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = global as typeof globalThis & {
  mongoose?: CachedConnection;
};

const cached = globalWithMongoose.mongoose ?? {
  conn: null,
  promise: null,
};

globalWithMongoose.mongoose = cached;

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
