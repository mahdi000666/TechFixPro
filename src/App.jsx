import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";          
import ProductsPage from "./pages/ProductsPage";
import LoginPage from "./pages/LoginPage";
import CategoryPage from "./pages/CategoryPage";
import CartPage from "./pages/CartPage";
import OrderConfirmation from "./pages/OrderConfirmation";
import RegisterSuccess from "./pages/RegisterSuccess";
import ProductDetailPage from "./pages/ProductDetailPage";
import SearchPage from "./pages/SearchPage";
import { getCategories } from "./DolibarrApi";

export default function App() {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories().then((cats) =>
      setCategories(cats.map((c) => ({ id: c.id, label: c.label || c.ref })))
    );
  }, []);

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      {/* Navbar reçoit cart pour afficher le badge dynamique */}
      <Navbar
        categories={categories}
        user={user}
        onLogout={() => setUser(null)}
        cart={cart}
      />

      <main className="flex-grow-1">
        <Routes>
          {/* nouvelle page d’accueil */}
          <Route path="/" element={<HomePage cart={cart} setCart={setCart} />} />
          <Route path="/search" element={<SearchPage cart={cart} setCart={setCart} />} />

          {/* autres pages */}
          <Route
            path="/products"
            element={<ProductsPage cart={cart} setCart={setCart} />}
          />
          <Route
            path="/product/:id"
            element={<ProductDetailPage cart={cart} setCart={setCart} />}
          />
          <Route
            path="/category/:id"
            element={<CategoryPage cart={cart} setCart={setCart} />}
          />
          <Route
            path="/cart"
            element={<CartPage cart={cart} setCart={setCart} user={user} />}
          />
          <Route path="/login" element={<LoginPage onLogin={setUser} />} />
          <Route path="/register-success" element={<RegisterSuccess />} />
          <Route path="/order/confirmation" element={<OrderConfirmation />} />
          <Route path="/search" element={<SearchPage cart={cart} setCart={setCart} />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
