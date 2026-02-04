import { createContext, useContext, useEffect, useState } from "react";

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [users, setUsers] = useState(
    JSON.parse(localStorage.getItem("users")) || []
  );

  const [products, setProducts] = useState(
    JSON.parse(localStorage.getItem("products")) || []
  );

  const [categories, setCategories] = useState(
    JSON.parse(localStorage.getItem("categories")) || []
  );

  const [orders, setOrders] = useState(
    JSON.parse(localStorage.getItem("orders")) || []
  );

  const [payments, setPayments] = useState(
    JSON.parse(localStorage.getItem("payments")) || []
  );

  const [coupons, setCoupons] = useState(
    JSON.parse(localStorage.getItem("admin_coupons")) || []
  );

  const [darkMode, setDarkMode] = useState(
    JSON.parse(localStorage.getItem("admin_dark_mode")) || false
  );

  const [revenue, setRevenue] = useState(0);

  /* ================= STORE DATA ================= */

  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("products", JSON.stringify(products));
    localStorage.setItem("categories", JSON.stringify(categories));
    localStorage.setItem("admin_dark_mode", JSON.stringify(darkMode));
  }, [users, products, categories, darkMode]);

  /* ================= REALTIME SYNC ================= */

  useEffect(() => {
    const sync = (e) => {
      if (e.key === "users") setUsers(JSON.parse(e.newValue) || []);
      if (e.key === "products") setProducts(JSON.parse(e.newValue) || []);
      if (e.key === "categories") setCategories(JSON.parse(e.newValue) || []);
      if (e.key === "orders") setOrders(JSON.parse(e.newValue) || []);
      if (e.key === "payments") setPayments(JSON.parse(e.newValue) || []);
      if (e.key === "admin_coupons") setCoupons(JSON.parse(e.newValue) || []);
    };

    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  /* ================= ANALYTICS ================= */

  useEffect(() => {
    const total = payments.reduce(
      (sum, p) => sum + (p.amount || 0),
      0
    );
    setRevenue(total);
  }, [payments]);

  const analytics = {
    totalUsers: users.length,
    totalProducts: products.length,
    totalOrders: orders.length,
    totalRevenue: revenue,
    activeCoupons: coupons.filter(c => c.status === "Active").length,
    flaggedProducts: products.filter(p => p.flagged).length,
  };

  /* ================= USER ACTIONS ================= */

  const approveUser = (id) => {
    setUsers(users.map(u =>
      u.id === id ? { ...u, approved: true } : u
    ));
  };

  const banUser = (id) => {
    setUsers(users.map(u =>
      u.id === id ? { ...u, banned: true } : u
    ));
  };

  /* ================= PRODUCT ACTIONS ================= */

  const flagProduct = (id) => {
    setProducts(products.map(p =>
      p.id === id ? { ...p, flagged: true } : p
    ));
  };

  /* ================= CATEGORY ================= */

  const addCategory = (name) => {
    setCategories([...categories, { id: Date.now(), name }]);
  };

  /* ================= SETTINGS ================= */

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  return (
    <AdminContext.Provider
      value={{
        users,
        products,
        categories,
        orders,
        payments,
        coupons,
        revenue,
        analytics,
        darkMode,

        approveUser,
        banUser,
        flagProduct,
        addCategory,
        toggleDarkMode,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);
