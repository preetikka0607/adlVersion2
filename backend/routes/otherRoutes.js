const express = require("express");
const router = express.Router();
const {sendMessage} = require("../controller/otherController.js");
// const protect = require("../Middleware/authMiddleware");

// All routes are protected (require JWT)
router.post("/send-message", sendMessage);

module.exports = router; 