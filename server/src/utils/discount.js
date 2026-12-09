function getDiscountPercent(product, orders) {
  const now = new Date();
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const targetYear = prevMonth.getFullYear();
  const targetMonth = prevMonth.getMonth();

  const hasOrder = orders.some((order) => {
    const orderDate = new Date(order.orderDate);
    const sameMonth =
      orderDate.getFullYear() === targetYear &&
      orderDate.getMonth() === targetMonth;
    return sameMonth && order.productId === product.id && order.status !== 'cancelled';
  });

  return hasOrder ? 0 : 25;
}

module.exports = { getDiscountPercent };