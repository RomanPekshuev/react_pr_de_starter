require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { sequelize } = require("./models");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/categories", require("./routes/categories"));
app.use("/api/products", require("./routes/products"));
app.use("/api/orders", require("./routes/orders"));

const PORT = Number(process.env.PORT || 3000);

async function start() {
  try {
    await sequelize.authenticate();
    console.log("Подключение к PostgreSQL установлено");
    await sequelize.sync();
    app.listen(PORT, () =>
      console.log(`Сервер запущен на http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error("Не удалось запустить сервер:", err);
    process.exit(1);
  }
}

start();
