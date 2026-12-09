const sequelize = require("../config/db");
const Category = require("./category");
const User = require("./user");
const Product = require("./product");
const Order = require("./order");

Category.hasMany(Product, { foreignKey: "categoryId" });
Product.belongsTo(Category, { foreignKey: "categoryId" });

User.hasMany(Order, { foreignKey: "userId" });
Order.belongsTo(User, { foreignKey: "userId" });

Product.hasMany(Order, { foreignKey: "productId" });
Order.belongsTo(Product, { foreignKey: "productId" });

module.exports = { sequelize, Category, User, Product, Order };
