const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const CommentRouter = require("./routes/CommentRouter");
const CommentOfPhotoRouter = require("./routes/CommentOfPhotoRouter");
const AuthRouter = require("./routes/AuthRouter");
const dbLoad = require("./db/dbLoad");
const User = require("./db/userModel");
const SchemaInfo = require("./db/schemaInfo");

const PORT = process.env.PORT || 8081;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use(session({
  secret: "photo-app-secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
  },
}));

app.use("/images", express.static(path.join(__dirname, "images")));

app.get("/", (request, response) => {
  response.send({ message: "Photo sharing API is running" });
});

app.use("/admin", AuthRouter);
app.use("/user", UserRouter);

app.get("/test/info", async (request, response) => {
  const info = await SchemaInfo.findOne({}).lean();
  response.status(200).json(info || { version: "1.0" });
});

app.use("/photosOfUser", PhotoRouter);
app.use("/comments", CommentRouter);
app.use("/commentsOfPhoto", CommentOfPhotoRouter);
app.use("/photos", PhotoRouter);

async function seedDatabase() {
  const count = await User.countDocuments();
  if (count > 0) {
    console.log("Database already contains data. Skipping seed.");
    return;
  }

  console.log("Database is empty. Seeding database...");
  await dbLoad();
  console.log("Database seeded.");
}

async function startServer() {
  await dbConnect();
  await seedDatabase();

  app.listen(PORT, () => {
    console.log("server listening on port " + PORT);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
