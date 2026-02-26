const express = require("express");
const prisma = require("../db");

const router = express.Router();

router.post("/identify", async (req, res) => {
  const { email, phoneNumber } = req.body;

  if (!email && !phoneNumber) {
    return res.status(400).json({
      error: "email or phoneNumber is required"
    });
  }

  return res.json({ message: "Identify endpoint working" });
});

module.exports = router;