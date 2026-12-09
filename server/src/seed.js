require('dotenv').config({ path: '../.env' });
const { sequelize, Category, User, Product, Order } = require('./models');
const mockData = require('../mockData.json');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Таблицы синхронизированы');

    const data = mockData.variantA;

    // Категории
    for (const cat of data.categories) {
      await Category.findOrCreate({
        where: { id: cat.id },
        defaults: { name: cat.name },
      });
    }
    console.log(`Категории: ${data.categories.length}`);

    // Пользователи
    for (const user of data.users) {
      await User.findOrCreate({
        where: { id: user.id },
        defaults: {
          login: user.login,
          fullName: user.fio,
          role: user.role,
        },
      });
    }
    console.log(`Пользователи: ${data.users.length}`);

    // Товары
    for (const product of data.products) {
      const totalStock = product.variants.reduce((sum, v) => sum + v.quantity, 0);
      await Product.findOrCreate({
        where: { id: product.id },
        defaults: {
          name: product.name,
          manufacturer: product.brand,
          description: product.composition,
          price: product.price,
          stock: totalStock,
          image: product.image_name || null,
          composition: product.composition,
          categoryId: product.category_id,
        },
      });
    }
    console.log(`Товары: ${data.products.length}`);

    // Заказы
    for (const order of data.orders) {
      for (const item of order.items) {
        await Order.findOrCreate({
          where: { id: item.id },
          defaults: {
            userId: order.user_id,
            productId: item.product_id,
            quantity: item.quantity,
            totalPrice: item.price * item.quantity,
            status: 'completed',
            orderDate: order.order_date,
          },
        });
      }
    }
    console.log(`Заказы: ${data.orders.length}`);

    console.log('Seed завершён успешно!');
    process.exit(0);
  } catch (error) {
    console.error('Ошибка seed:', error);
    process.exit(1);
  }
}

seed();