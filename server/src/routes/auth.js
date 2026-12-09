const express = require("express");
const { User } = require("../models");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { login } = req.body || {};
    if (!login) return res.status(400).json({ error: "Укажите login" });

    const user = await User.findOne({ where: { login } });
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });

    res.json({
      id: user.id,
      login: user.login,
      fullName: user.fullName,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ error: "Ошибка сервера" });
  }
});

module.exports = router;
