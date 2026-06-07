const express = require("express");
const fs = require("fs");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();
const imagesDir = path.join(__dirname, "../images");

function safeFileName(fileName) {
  return path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, "_");
}

function formatPhoto(photo) {
  return {
    _id: photo._id,
    user_id: photo.user_id,
    file_name: photo.file_name,
    date_time: photo.date_time,
    comments: (photo.comments || []).map((comment) => ({
      _id: comment._id,
      comment: comment.comment,
      date_time: comment.date_time,
      user: comment.user_id
        ? {
            _id: comment.user_id._id,
            first_name: comment.user_id.first_name,
            last_name: comment.user_id.last_name,
          }
        : null,
    })),
  };
}

router.get("/:id", async (request, response) => {
  const id = request.params.id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id: " + id });
  }

  try {
    const user = await User.findById(id).select("_id").lean();
    if (!user) {
      return response.status(400).json({ message: "User not found with id: " + id });
    }

    const photos = await Photo.find({ user_id: id })
      .select("_id user_id comments file_name date_time")
      .populate("comments.user_id", "_id first_name last_name")
      .lean();

    return response.status(200).json(photos.map(formatPhoto));
  } catch (error) {
    console.error("Error fetching photos:", error);
    return response.status(400).json({ message: "Invalid user id: " + id });
  }
});

const storage = multer.diskStorage({
  destination: function (request, file, callback) {
    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true });
    }

    callback(null, imagesDir);
  },
  filename: function (request, file, callback) {
    callback(null, Date.now() + "-" + safeFileName(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (request, file, callback) {
    if (!file.mimetype.startsWith("image/")) {
      return callback(new Error("Only image files are allowed"));
    }

    return callback(null, true);
  },
});

router.post("/new", (request, response) => {
  if (!request.session.user) {
    return response.status(400).send("Please login before uploading photos");
  }

  upload.single("photo")(request, response, async (error) => {
    if (error) {
      return response.status(400).send(error.message);
    }

    if (!request.file) {
      return response.status(400).send("No file uploaded");
    }

    try {
      const newPhoto = await Photo.create({
        file_name: request.file.filename,
        user_id: request.session.user._id,
        comments: [],
      });

      return response.status(200).send(newPhoto);
    } catch (dbError) {
      console.error("Error creating photo:", dbError);
      return response.status(500).send("Internal server error");
    }
  });
});

module.exports = router;
