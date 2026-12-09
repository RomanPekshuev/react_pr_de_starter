const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Order, User, Product } = require('../models');
const { checkUser } = require('../utils/check');
const { getDiscountPercent } = require('../utils/discount');

router.get('/', checkUser, async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'client') {
      where.userId = req.user.id;
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: User, attributes: ['id', 'fullName', 'role'] },
        { model: Product },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', checkUser, async (req, res) => {
  const t = await Order.sequelize.transaction();
  try {
    const { productId, quantity } = req.body;

    if (!quantity || quantity < 1) {
      await t.rollback();
      return res.status(400).json({ error: 'quantity должен быть >= 1' });
    }

    const product = await Product.findByPk(productId, { transaction: t });
    if (!product) {
      await t.rollback();
      return res.status(404).json({ error: 'Товар не найден' });
    }

    if (product.stock < quantity) {
      await t.rollback();
      return res.status(400).json({ error: 'Недостаточно товара на складе' });
    }

    const allOrders = await Order.findAll({
      where: { status: { [Op.ne]: 'cancelled' } },
      transaction: t,
    });
    const discountPercent = getDiscountPercent(product, allOrders);
    const priceWithDiscount = Math.round(product.price * (1 - discountPercent / 100));
    const totalPrice = priceWithDiscount * quantity;

    const order = await Order.create(
      {
        userId: req.user.id,
        productId,
        quantity,
        totalPrice,
        status: 'new',
        orderDate: new Date().toISOString().split('T')[0],
      },
      { transaction: t }
    );

    await product.update({ stock: product.stock - quantity }, { transaction: t });

    await t.commit();
    res.status(201).json(order);
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id', checkUser, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: Product }],
    });

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    const { status } = req.body;

    if (status === 'cancelled' && order.status !== 'cancelled') {
      await order.Product.update({
        stock: order.Product.stock + order.quantity,
      });
    }

    await order.update({ status: status || order.status });

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', checkUser, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Только администратор может удалять заказы' });
    }

    const order = await Order.findByPk(req.params.id, {
      include: [{ model: Product }],
    });

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    if (order.status !== 'cancelled') {
      await order.Product.update({
        stock: order.Product.stock + order.quantity,
      });
    }

    await order.destroy();

    res.json({ message: 'Заказ удалён' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;