import { useState, useEffect } from "react";
import { loadFromStorage, saveToStorage } from "./services/storage";
import { enrichProduct } from "./utils/catalogLogic";
import mockData from "./data/mockData.json";

import Header from "./components/Header";
import Notification from "./components/Notification";
import CatalogPage from "./pages/CatalogPage";
import LoginPage from "./pages/LoginPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import OrdersPage from "./pages/OrdersPage";

function App() {
  const [screen, setScreen] = useState("catalog");
  const [prevScreen, setPrevScreen] = useState("catalog");
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [draftItems, setDraftItems] = useState([]);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const data = mockData.variantA;
    setUsers(loadFromStorage("users", data.users));
    setCategories(loadFromStorage("categories", data.categories));
    setProducts(loadFromStorage("products", data.products));
    setOrders(loadFromStorage("orders", data.orders));
    setCurrentUser(loadFromStorage("currentUser", null));
  }, []);

  useEffect(() => {
    if (products.length) {
      saveToStorage("products", products);
    }
  }, [products]);

  useEffect(() => {
    saveToStorage("orders", orders);
  }, [orders]);

  useEffect(() => {
    saveToStorage("currentUser", currentUser);
  }, [currentUser]);

  useEffect(() => {
    const titles = {
      catalog: "Каталог товаров",
      login: "Вход в систему",
      detail: "Карточка товара",
      orders: "Управление заказами",
    };
    document.title = `Шаг вперёд — ${titles[screen] || ""}`;
  }, [screen]);

  const navigateTo = (nextScreen, productId = null) => {
    setPrevScreen(screen);
    setScreen(nextScreen);
    if (productId) {
      setSelectedProductId(productId);
    }
  };

  const goBack = () => {
    setScreen(prevScreen);
  };

  const handleConfirmOrder = () => {
    if (draftItems.length === 0) {
      return;
    }

    const newOrder = {
      id: Date.now(),
      user_id: currentUser.id,
      user_fio: currentUser.fio,
      order_date: new Date().toISOString().split("T")[0],
      items: draftItems,
    };

    const updatedProducts = products.map((p) => {
      const orderItemsForProduct = draftItems.filter(
        (item) => item.product_id === p.id
      );
      if (orderItemsForProduct.length === 0) {
        return p;
      }

      const updatedVariants = p.variants.map((v) => {
        const orderedItem = orderItemsForProduct.find(
          (item) => item.variant_id === v.id
        );
        if (orderedItem) {
          return { ...v, quantity: v.quantity - orderedItem.quantity };
        }
        return v;
      });
      return { ...p, variants: updatedVariants };
    });

    setOrders((prev) => [...prev, newOrder]);
    setProducts(updatedProducts);
    setDraftItems([]);
    setNotice({ type: "success", text: "Заказ успешно оформлен!" });
    setTimeout(() => setNotice(null), 3000);
    navigateTo("catalog");
  };

  const handleDeleteOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      return;
    }

    const updatedProducts = products.map((p) => {
      const orderItemsForProduct = order.items.filter(
        (item) => item.product_id === p.id
      );
      if (orderItemsForProduct.length === 0) {
        return p;
      }
      const updatedVariants = p.variants.map((v) => {
        const returnedItem = orderItemsForProduct.find(
          (item) => item.variant_id === v.id
        );
        if (returnedItem) {
          return { ...v, quantity: v.quantity + returnedItem.quantity };
        }
        return v;
      });
      return { ...p, variants: updatedVariants };
    });

    setProducts(updatedProducts);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const handleDeleteItem = (orderId, itemId) => {
    const order = orders.find((o) => o.id === orderId);
    const item = order.items.find((i) => i.id === itemId);

    const updatedProducts = products.map((p) => {
      if (p.id !== item.product_id) {
        return p;
      }
      return {
        ...p,
        variants: p.variants.map((v) =>
          v.id === item.variant_id
            ? { ...v, quantity: v.quantity + item.quantity }
            : v
        ),
      };
    });
    setProducts(updatedProducts);

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return { ...o, items: o.items.filter((i) => i.id !== itemId) };
        }
        return o;
      })
    );
  };

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const enrichedProducts = products.map((p) =>
    enrichProduct(p, categories, orders)
  );
  const enrichedSelectedProduct = selectedProduct
    ? enrichProduct(selectedProduct, categories, orders)
    : null;

  return (
    <div className="app">
      <Header
        currentUser={currentUser}
        onLogout={() => {
          setCurrentUser(null);
          navigateTo("catalog");
        }}
        onNavigate={navigateTo}
        screen={screen}
      />

      <div className="container">
        <Notification notice={notice} onClose={() => setNotice(null)} />
      </div>

      {screen === "catalog" && (
        <CatalogPage
          products={enrichedProducts}
          currentUser={currentUser}
          onProductClick={(id) => navigateTo("detail", id)}
        />
      )}
      {screen === "login" && (
        <LoginPage
          users={users}
          onLogin={(user) => {
            setCurrentUser(user);
            navigateTo("catalog");
          }}
          onBack={goBack}
        />
      )}
      {screen === "detail" && enrichedSelectedProduct && (
        <ProductDetailPage
          product={enrichedSelectedProduct}
          currentUser={currentUser}
          draftItems={draftItems}
          setDraftItems={setDraftItems}
          onBack={goBack}
          onConfirm={handleConfirmOrder}
        />
      )}
      {screen === "orders" && (
        <OrdersPage
          orders={orders}
          currentUser={currentUser}
          onDeleteOrder={handleDeleteOrder}
          onDeleteItem={handleDeleteItem}
          onBack={goBack}
        />
      )}
    </div>
  );
}

export default App;