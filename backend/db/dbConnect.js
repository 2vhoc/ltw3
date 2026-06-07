const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

let mongod = null;

async function dbConnect() {
  try {
    if (process.env.DB_URL) {
      await mongoose.connect(process.env.DB_URL, { serverSelectionTimeoutMS: 3000 });
      console.log("Successfully connected to MongoDB at", process.env.DB_URL);
      return;
    }
  } catch (err) {
    console.log("Failed to connect to real MongoDB, falling back to MemoryServer...");
    await mongoose.disconnect();
  }

  const dbPath = process.env.MONGO_MEMORY_DB_PATH || path.join(__dirname, "../mongodb_data");
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }

  mongod = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: "wiredTiger",
    },
  });

  await mongoose.connect(mongod.getUri());
  console.log("Successfully connected to MongoMemoryServer");
}

module.exports = dbConnect;
