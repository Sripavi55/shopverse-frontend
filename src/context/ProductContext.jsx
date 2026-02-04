import { createContext, useContext, useEffect, useState } from "react";
import baseProducts from "../data/products";

const ProductContext = createContext();

export function ProductProvider({ children }) {
  /* ================= CORE PRODUCTS ================= */

  const [sellerProducts, setSellerProducts] = useState(() => {
    const saved = localStorage.getItem("products");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(sellerProducts));
  }, [sellerProducts]);

  /* ================= META MAPS ================= */

  const [reviewsMap, setReviewsMap] = useState(() => {
    const saved = localStorage.getItem("productReviews");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("productReviews", JSON.stringify(reviewsMap));
  }, [reviewsMap]);

  const [approvalMap, setApprovalMap] = useState(() => {
    const saved = localStorage.getItem("productApproval");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("productApproval", JSON.stringify(approvalMap));
  }, [approvalMap]);

  const [flagMap, setFlagMap] = useState(() => {
    const saved = localStorage.getItem("productFlags");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("productFlags", JSON.stringify(flagMap));
  }, [flagMap]);

  const [stockMap, setStockMap] = useState(() => {
    const saved = localStorage.getItem("productStock");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("productStock", JSON.stringify(stockMap));
  }, [stockMap]);

  /* ================= NORMALIZED PRODUCTS ================= */

  const products = [...baseProducts, ...sellerProducts].map((p) => {
    const isSellerProduct = !!p.sellerId;

    return {
      ...p,
      id: p.id,

      // ❌ no hardcode
      sellerId: p.sellerId || null,

      name: p.name || p.title || "Unnamed Product",
      image:
        p.image ||
        p.img ||
        p.thumbnail ||
        "https://via.placeholder.com/150",

      // ✅ REALTIME STATUS
      status:
        approvalMap[p.id] ??
        p.status ??
        (isSellerProduct ? "PENDING" : "APPROVED"),

      reviews: reviewsMap[p.id] || [],
      flagged: flagMap[p.id] || false,
      stock: stockMap[p.id] ?? p.stock ?? 0,
      isActive: p.isActive !== false,
    };
  });

  /* ================= SELLER ================= */

  const addProduct = (product) => {
    setSellerProducts((prev) => [
      ...prev,
      {
        ...product,
        status: "PENDING", // realtime
        sellerId: product.sellerId,
        isActive: true,
      },
    ]);
  };

  const deleteProduct = (productId) => {
    setSellerProducts((prev) =>
      prev.filter((p) => p.id !== productId)
    );
  };

  /* ================= ADMIN ================= */

  const approveProduct = (id) => {
    setApprovalMap((prev) => ({ ...prev, [id]: "APPROVED" }));
  };

  const rejectProduct = (id) => {
    setApprovalMap((prev) => ({ ...prev, [id]: "REJECTED" }));
  };

  const flagProduct = (id) => {
    setFlagMap((prev) => ({ ...prev, [id]: true }));
  };

  const unflagProduct = (id) => {
    setFlagMap((prev) => ({ ...prev, [id]: false }));
  };

  /* ================= STOCK ================= */

  const reduceStock = (items) => {
    setStockMap((prev) => {
      const updated = { ...prev };
      items.forEach((item) => {
        updated[item.productId] =
          (updated[item.productId] ?? item.stock ?? 0) -
          item.quantity;
      });
      return updated;
    });
  };

  const restoreStockAfterCancel = (items) => {
    setStockMap((prev) => {
      const updated = { ...prev };
      items.forEach((item) => {
        updated[item.productId] =
          (updated[item.productId] ?? 0) + item.quantity;
      });
      return updated;
    });
  };

  /* ================= REALTIME SYNC ================= */

  useEffect(() => {
    const sync = (e) => {
      if (e.key === "products") {
        setSellerProducts(
          e.newValue ? JSON.parse(e.newValue) : []
        );
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <ProductContext.Provider
      value={{
        products,

        addProduct,
        deleteProduct,

        approveProduct,
        rejectProduct,
        flagProduct,
        unflagProduct,

        addReview: () => {},
        editReview: () => {},
        deleteReview: () => {},

        reduceStock,
        restoreStockAfterCancel,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export const useProducts = () => useContext(ProductContext);
