import { createContext, useContext, useEffect, useState } from "react";

const OrderContext = createContext();

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState(() => {
    const stored = localStorage.getItem("orders");
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  /* ================= PLACE ORDER (BUYER) ================= */
  const placeOrder = (order) => {
    const totalAmount =
      typeof order.amount === "object"
        ? Number(order.amount.total || 0)
        : Number(order.amount || 0);

    const now = new Date().toISOString();

    const newOrder = {
      id: Date.now(),
      buyerId: order.buyerId,
      buyerEmail: order.buyerEmail,
      buyerName: order.buyerName || "Customer",
      items: order.items || [],
      address: order.address || {},
      amount: totalAmount,
      amountBreakup: typeof order.amount === "object" ? order.amount : null,
      status: "PLACED",
      createdAt: now,
      placedDate: now,
    };

    setOrders((prev) => [newOrder, ...prev]);
  };

  /* ================= UPDATE STATUS (ADMIN) ================= */
  const updateOrderStatus = (orderId, status, extra = {}) => {
    const normalizedStatus = status.toUpperCase();

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: normalizedStatus, ...extra }
          : o
      )
    );
  };

  /* ================= BUYER ORDERS ================= */
  const getBuyerOrders = (buyerId) => {
    return orders.filter((o) => o.buyerId === buyerId);
  };

  /* ================= SELLER ORDERS ================= */
  const getSellerOrders = (sellerId) => {
    return orders
      .map((order) => {
        const sellerItems = order.items.filter(
          (item) => item.sellerId === sellerId
        );

        return sellerItems.length
          ? { ...order, items: sellerItems }
          : null;
      })
      .filter(Boolean);
  };

  /* ================= SELLER REVENUE ================= */
  const getSellerRevenue = (sellerId) => {
    return getSellerOrders(sellerId).reduce(
      (sum, order) =>
        sum +
        order.items.reduce(
          (s, i) =>
            i.status === "CANCELLED"
              ? s
              : s + Number(i.price) * Number(i.quantity || 1),
          0
        ),
      0
    );
  };

  /* ================= SELLER UPDATE ITEM STATUS ================= */
  const updateSellerOrderStatus = (
    orderId,
    sellerId,
    status,
    extra = {}
  ) => {
    const normalizedStatus = status.toUpperCase();

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;

        const updatedItems = order.items.map((item) =>
          item.sellerId === sellerId
            ? { ...item, status: normalizedStatus }
            : item
        );

        const allCancelled = updatedItems.every(
          (i) => i.status === "CANCELLED"
        );
        const allDelivered = updatedItems.every(
          (i) => i.status === "DELIVERED"
        );

        let orderStatus = order.status;
        if (allCancelled) orderStatus = "CANCELLED";
        else if (allDelivered) orderStatus = "DELIVERED";

        return {
          ...order,
          status: orderStatus,
          items: updatedItems,
          ...extra,
        };
      })
    );
  };

  /* ================= SELLER CANCEL ================= */
  const cancelOrderBySeller = (orderId, sellerId) => {
    updateSellerOrderStatus(orderId, sellerId, "CANCELLED", {
      cancelledDate: new Date().toISOString(),
    });
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        placeOrder,
        updateOrderStatus,
        getBuyerOrders,
        getSellerOrders,
        getSellerRevenue,
        updateSellerOrderStatus,
        cancelOrderBySeller,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => useContext(OrderContext);
