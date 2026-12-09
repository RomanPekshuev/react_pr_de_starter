const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  login: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  fullName: { type: DataTypes.STRING(150), allowNull: false },
  role: {
    type: DataTypes.ENUM("client", "manager", "admin"),
    allowNull: false,
  },
}, {
  tableName: "users",
  timestamps: false,
});

module.exports = User;
