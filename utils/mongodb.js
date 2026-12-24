import mongoose from "mongoose";
import "dotenv/config";

// Serverless functions reuse the module between warm invocations, so cache the
// connection promise instead of reconnecting on every request.
let connectionPromise = null;

export const ConnectMongoDb = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI environment variable is not set");
    }

    if (!connectionPromise) {
        connectionPromise = mongoose
            .connect(process.env.MONGODB_URI, {
                serverSelectionTimeoutMS: 10000,
            })
            .then((connection) => {
                console.log("MongoDB connected");
                return connection;
            })
            .catch((error) => {
                connectionPromise = null;
                console.error("MongoDB Connection Failed:", error.message);
                throw error;
            });
    }

    return connectionPromise;
};
