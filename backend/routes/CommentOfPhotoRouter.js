const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");

const router = express.Router();

router.post("/:photo_id", async (request, response) => {
  const photoId = request.params.photo_id;
  const commentText = typeof request.body.comment === "string"
    ? request.body.comment.trim()
    : "";

  if (!request.session.user) {
    return response.status(400).send("Please login before adding comments");
  }

  if (!commentText) {
    return response.status(400).send("Comment text is required");
  }

  if (!mongoose.Types.ObjectId.isValid(photoId)) {
    return response.status(400).send("Invalid photo id");
  }

  try {
    const photo = await Photo.findById(photoId);
    if (!photo) {
      return response.status(400).send("Photo not found");
    }

    const newComment = {
      comment: commentText,
      user_id: request.session.user._id,
    };

    photo.comments.push(newComment);
    await photo.save();

    return response.status(200).send({
      ...newComment,
      _id: photo.comments[photo.comments.length - 1]._id,
      date_time: photo.comments[photo.comments.length - 1].date_time,
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    return response.status(500).send("Internal server error");
  }
});

module.exports = router;
