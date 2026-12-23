
import mongoose from "mongoose";

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured in environment variables."
    );
  }

  mongoose.set("strictQuery", true);

  // Connect to MongoDB
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000
  });

  console.log("MongoDB connected successfully!");

  // Monitor database connection
  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected!");
  });

  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.message);
  });

  mongoose.connection.on("reconnected", () => {
    console.log("MongoDB reconnected successfully!");
  });

  return mongoose.connection;
}
