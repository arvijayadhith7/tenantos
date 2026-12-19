import mongoose from "mongoose";

export async function connectPlatformDB() {
  const uri =
    process.env.PLATFORM_MONGO_URI ||
    "mongodb://127.0.0.1:27017/tenantos_platform";

  try {
    await mongoose.connect(uri);
    console.log("MongoDB Platform DB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
}
