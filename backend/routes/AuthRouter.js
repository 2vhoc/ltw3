const express = require("express");
const router = express.Router();
const User = require("../db/userModel");

router.post("/login", async (request, response) => {
  try {
    const loginName = (request.body.login_name || "").trim();
    const password = request.body.password || "";
    
    if (!loginName || !password) {
      return response.status(400).send("Login name and password are required");
    }

    const user = await User.findOne({ login_name: loginName });
    
    if (!user || user.password !== password) {
      return response.status(400).send("Invalid login name or password");
    }

    request.session.user = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name
    };

    response.status(200).send(request.session.user);
  } catch (error) {
    console.error("Login error", error);
    response.status(500).send("Internal server error");
  }
});

router.post("/logout", (request, response) => {
  if (!request.session.user) {
    return response.status(400).send("Not logged in");
  }

  request.session.destroy((error) => {
    if (error) {
      return response.status(500).send("Failed to logout");
    }

    response.clearCookie("connect.sid");
    response.status(200).send("Logged out successfully");
  });
});

module.exports = router;
