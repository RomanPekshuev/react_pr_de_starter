import { useState, useMemo } from "react";
import ProductCard from "../components/ProductCard";

export default function CatalogPage({ products, currentUser, onProductClick }) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sortOrder, setSortOrder] = useState("");

  const categories = useMemo(() => {
    const unique = [];
    products.forEach((p) => {
      if (!unique.find((c) => c.id === p.category_id)) {
        unique.push({ id: p.category_id, name: p.categoryName });
      }
    });
    return [{ id: "", name: "Все категории" }, ...unique];
  }, [products]);

  const visibleProducts = useMemo(() => {
    let result = [...products];

    if (categoryId) {
      result = result.filter((item) => String(item.category_id) === categoryId);
    }

    const query = search.trim().toLowerCase();
    if (query) {
      result = result.filter((item) => {
        return (
          item.name.toLowerCase().includes(query) ||
          item.brand.toLowerCase().includes(query) ||
          (item.composition && item.composition.toLowerCase().includes(query))
        );
      });
    }

    if (sortOrder === "price_asc") {
      result.sort((a, b) => a.discountedPrice - b.discountedPrice);
    } else if (sortOrder === "price_desc") {
      result.sort((a, b) => b.discountedPrice - a.discountedPrice);
    }

    return result;
  }, [products, categoryId, search, sortOrder]);

  return (
    <div className="container">
      {currentUser && (
        <div className="toolbar">
          <input
            placeholder="Поиск по названию и описанию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="">Сортировка</option>
            <option value="price_asc">Цена: по возрастанию</option>
            <option value="price_desc">Цена: по убыванию</option>
          </select>
        </div>
      )}
      <div className="catalog-list">
        {visibleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onSelect={onProductClick}
          />
        ))}
      </div>
    </div>
  );
}