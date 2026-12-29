import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

let connectionPromise = null;

export const ConnectMongoDb = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not configured");

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .then((m) => {
        console.log("MongoDb Connect Suc");
        return m.connection;
      })
      .catch((error) => {
        console.log("MongoDB Connection Failed:", error.message);
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
};
