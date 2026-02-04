import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

const SellerProductContext = createContext();

export function SellerProductProvider({ children }) {
  const { user } = useAuth();

  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("products");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  /* ================= ADD PRODUCT ================= */
  const addSellerProduct = (product) => {
    if (!user) return;

    const newProduct = {
      ...product,
      id: product.id ?? Date.now(),   // 🔒 STABLE ID
      sellerId: user.email,           // 🔒 OWNER
    };

    setProducts((prev) => [...prev, newProduct]);
  };

  /* ================= DELETE PRODUCT ================= */
  const deleteSellerProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  /* ================= UPDATE PRODUCT ================= */
  const updateSellerProduct = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === updatedProduct.id
          ? { ...updatedProduct, sellerId: p.sellerId }
          : p
      )
    );
  };

  /* ================= SELLER VIEW (FILTER ONLY) ================= */
  const sellerProducts = user
    ? products.filter((p) => p.sellerId === user.email)
    : [];

  /* ================= BUYER VIEW ================= */
  const buyerProducts = products;

  /* ================= STOCK CHECK ================= */
  const hasSufficientStock = (items) => {
    return items.every((item) => {
      const product = products.find(
        (p) => p.id === item.productId
      );
      if (!product) return false;
      return product.stock >= Number(item.quantity || 1);
    });
  };

  /* ================= REDUCE STOCK ================= */
  const reduceStockAfterOrder = (items) => {
    setProducts((prev) =>
      prev.map((product) => {
        const orderedItem = items.find(
          (i) => i.productId === product.id
        );
        if (!orderedItem) return product;

        return {
          ...product,
          stock: product.stock - Number(orderedItem.quantity || 1),
        };
      })
    );
  };

  /* ================= RESTORE STOCK ================= */
  const restoreStockAfterCancel = (items) => {
    setProducts((prev) =>
      prev.map((product) => {
        const cancelledItem = items.find(
          (i) => i.productId === product.id
        );
        if (!cancelledItem) return product;

        return {
          ...product,
          stock: product.stock + Number(cancelledItem.quantity || 1),
        };
      })
    );
  };

  return (
    <SellerProductContext.Provider
      value={{
        products: buyerProducts,
        sellerProducts,
        addSellerProduct,
        deleteSellerProduct,
        updateSellerProduct,
        hasSufficientStock,
        reduceStockAfterOrder,
        restoreStockAfterCancel,
      }}
    >
      {children}
    </SellerProductContext.Provider>
  );
}

export const useSellerProducts = () =>
  useContext(SellerProductContext);
