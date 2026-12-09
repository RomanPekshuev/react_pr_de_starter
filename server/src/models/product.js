const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Product = sequelize.define("Product", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT },
  manufacturer: { type: DataTypes.STRING(100) },
  composition: { type: DataTypes.STRING(255) },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  image: { type: DataTypes.STRING(255), allowNull: true },
  sizes: { type: DataTypes.JSONB, allowNull: true },
}, {
  tableName: "products",
  timestamps: false,
});

module.exports = Product;
