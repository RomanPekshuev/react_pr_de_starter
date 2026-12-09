export default function OrdersPage({
  orders,
  currentUser,
  onDeleteOrder,
  onDeleteItem,
  onBack,
}) {
  const isAdmin = currentUser?.role === "admin";

  return (
    <div className="orders-page">
      <button className="btn" onClick={onBack}>
        ← Назад
      </button>
      <h2>Управление заказами</h2>

      {orders.length === 0 ? (
        <p>Заказов пока нет.</p>
      ) : (
        orders.map((order) => {
          const totalSum = order.items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          );
          return (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <span>
                  Заказ №{order.id} от {order.order_date} | Клиент:{" "}
                  {order.user_fio}
                </span>
                <div>
                  {isAdmin && (
                    <button
                      className="btn"
                      style={{ marginRight: "8px" }}
                      onClick={() =>
                        alert("Функция изменения даты (заглушка для ДЭ)")
                      }
                    >
                      Изменить дату
                    </button>
                  )}
                  <button
                    className="btn btn-danger"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Удалить заказ целиком? Остатки будут возвращены на склад."
                        )
                      ) {
                        onDeleteOrder(order.id);
                      }
                    }}
                  >
                    Удалить заказ
                  </button>
                </div>
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Товар</th>
                    <th>Размер</th>
                    <th>Кол-во</th>
                    <th>Цена за ед.</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.productName}</td>
                      <td>{item.size}</td>
                      <td>{item.quantity}</td>
                      <td>{item.price} ₽</td>
                      <td>
                        {isAdmin && (
                          <button
                            className="btn btn-danger"
                            style={{ fontSize: "0.8rem", padding: "4px 8px" }}
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Удалить эту позицию? Остаток вернется на склад."
                                )
                              ) {
                                onDeleteItem(order.id, item.id);
                              }
                            }}
                          >
                            Удалить позицию
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div
                style={{ textAlign: "right", marginTop: "12px", fontWeight: "bold" }}
              >
                Итого: {totalSum} ₽
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}