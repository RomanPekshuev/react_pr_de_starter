const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Product, Category, Order } = require('../models');
const { getDiscountPercent } = require('../utils/discount');

async function buildResult(products) {
  let allOrders = [];
  try {
    allOrders = await Order.findAll({
      where: { status: { [Op.ne]: 'cancelled' } },
    });
  } catch (error) {
    console.error('Не удалось получить заказы для расчёта скидок:', error.message);
  }

  return products.map((product) => {
    let discountPercent = 25;
    try {
      discountPercent = getDiscountPercent(product, allOrders);
    } catch (error) {
      console.error('Ошибка расчёта скидки для товара', product.id, error.message);
    }
    const finalPrice = Math.round(product.price * (1 - discountPercent / 100));
    return {
      ...product.toJSON(),
      discountPercent,
      finalPrice,
    };
  });
}

router.get('/', async (req, res) => {
  try {
    const { search, categoryId, sort } = req.query;

    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const order = [];
    if (sort === 'price_asc') {
      order.push(['price', 'ASC']);
    } else if (sort === 'price_desc') {
      order.push(['price', 'DESC']);
    }

    const products = await Product.findAll({
      where,
      include: [{ model: Category }],
      order,
    });

    const result = await buildResult(products);
    res.json(result);
  } catch (error) {
    console.error('Ошибка в GET /api/products:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Category }],
    });
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const [result] = await buildResult([product]);
    res.json(result);
  } catch (error) {
    console.error('Ошибка в GET /api/products/:id:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;