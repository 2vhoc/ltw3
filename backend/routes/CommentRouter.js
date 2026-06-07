const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

router.get("/:id", async (request, response) => {
  const id = request.params.id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id: " + id });
  }

  try {
    const user = await User.findById(id).select("_id first_name last_name").lean();
    if (!user) {
      return response.status(400).json({ message: "User not found with id: " + id });
    }

    const photos = await Photo.find({
      "comments.user_id": new mongoose.Types.ObjectId(id),
    })
      .select("_id file_name user_id comments")
      .lean();

    const comments = [];
    photos.forEach((photo) => {
      (photo.comments || []).forEach((comment) => {
        if (comment.user_id && comment.user_id.toString() === id) {
          comments.push({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo: {
              _id: photo._id,
              file_name: photo.file_name,
              user_id: photo.user_id,
            },
          });
        }
      });
    });

    comments.sort((a, b) => new Date(b.date_time) - new Date(a.date_time));

    return response.status(200).json({ user, comments });
  } catch (error) {
    console.error("Error fetching user comments:", error);
    return response.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
