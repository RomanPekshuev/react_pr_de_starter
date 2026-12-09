import { useState } from "react";

export default function ProductDetailPage({
  product,
  currentUser,
  draftItems,
  setDraftItems,
  onBack,
  onConfirm,
}) {
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [fieldError, setFieldError] = useState("");

  const selectedVariant = product.variants.find(
    (v) => v.id === Number(selectedVariantId)
  );

  const handleQuantityChange = (event) => {
    const raw = event.target.value;
    if (!/^\d*$/.test(raw)) {
      setFieldError("Введите целое положительное число.");
      return;
    }
    if (selectedVariant && Number(raw) > selectedVariant.quantity) {
      setFieldError(`Доступно не более ${selectedVariant.quantity} шт.`);
      return;
    }
    if (Number(raw) === 0) {
      setFieldError("Количество должно быть больше 0.");
      return;
    }
    setFieldError("");
    setQuantity(raw);
  };

  const handleAddToDraft = () => {
    if (!selectedVariant) {
      setFieldError("Выберите размер");
      return;
    }
    if (!quantity || Number(quantity) <= 0) {
      setFieldError("Введите корректное количество");
      return;
    }

    const newItem = {
      id: Date.now(),
      product_id: product.id,
      variant_id: selectedVariant.id,
      size: selectedVariant.size,
      quantity: Number(quantity),
      price: product.discountedPrice,
      productName: `${product.brand} ${product.name}`,
    };

    setDraftItems([...draftItems, newItem]);
    setQuantity("");
    setSelectedVariantId("");
    setFieldError("");
  };

  return (
    <div className="detail-page">
      <button className="btn" onClick={onBack}>
        ← Назад
      </button>
      <h2>
        {product.brand} {product.name}
      </h2>
      <p>Категория: {product.categoryName}</p>
      <p>Состав: {product.composition}</p>
      <p>
        Цена: <strong>{product.discountedPrice} ₽</strong>{" "}
        {product.discountPercent > 0 && (
          <span style={{ textDecoration: "line-through", color: "#999" }}>
            {product.price} ₽
          </span>
        )}
      </p>

      <div
        style={{
          margin: "20px 0",
          display: "flex",
          gap: "12px",
          alignItems: "center",
        }}
      >
        <select
          value={selectedVariantId}
          onChange={(e) => setSelectedVariantId(e.target.value)}
        >
          <option value="">Выберите размер</option>
          {product.variants.map((v) => (
            <option key={v.id} value={v.id} disabled={v.quantity === 0}>
              {v.size} (Остаток: {v.quantity})
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Кол-во"
          value={quantity}
          onChange={handleQuantityChange}
          style={{ width: "80px", padding: "8px" }}
        />
      </div>
      {fieldError && <span className="field-error">{fieldError}</span>}

      <div style={{ marginTop: "16px" }}>
        <button
          className="btn btn-primary"
          onClick={handleAddToDraft}
          disabled={!currentUser}
        >
          Добавить в заказ
        </button>
        {!currentUser && (
          <p className="field-error">
            Для оформления заказа необходимо войти в систему.
          </p>
        )}
      </div>

      {draftItems.length > 0 && (
        <div className="draft-block">
          <h3>Черновик заказа:</h3>
          <ul>
            {draftItems.map((item) => (
              <li key={item.id}>
                {item.productName} (Размер: {item.size}) — {item.quantity} шт. ×{" "}
                {item.price} ₽
              </li>
            ))}
          </ul>
          <button
            className="btn btn-primary"
            onClick={onConfirm}
            style={{ marginRight: "12px" }}
          >
            Подтвердить заказ
          </button>
          <button
            className="btn btn-danger"
            onClick={() => setDraftItems([])}
          >
            Отказаться
          </button>
        </div>
      )}
    </div>
  );
}