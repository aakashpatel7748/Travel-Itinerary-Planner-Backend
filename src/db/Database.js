import mongoose from "mongoose";

async function connectToDatabase() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (mongoose.connection.readyState === 2) {
        console.log("[DB] Already connecting. Waiting...");
        return new Promise((resolve) => {
            mongoose.connection.once("connected", () => {
                resolve(mongoose.connection);
            });
        });
    }

    const dbUri = process.env.MONGODB_URI;
    if (!dbUri) {
        console.error("[DB Error] MONGODB_URI is not defined in the environment variables!");
        throw new Error("MONGODB_URI is not defined");
    }

    try {
        await mongoose.connect(dbUri);
        console.log("[DB] MongoDB Database connected successfully.");
        return mongoose.connection;
    } catch (err) {
        console.error("[DB Error] Failed to connect to MongoDB:", err.message);
        throw err;
    }
}

export default connectToDatabase;
