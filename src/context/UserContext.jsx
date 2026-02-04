import { createContext, useContext, useEffect, useState } from "react";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [auditLog, setAuditLog] = useState([]);

  /* LOAD */
  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("users")) || [];
    const a = JSON.parse(localStorage.getItem("user_audit")) || [];

    setUsers(
      u.map((x) => ({
        ...x,
        __uid: x.__uid || crypto.randomUUID(),
        role: x.role === "admin" ? "buyer" : x.role,
        status: x.status || "active",
      }))
    );
    setAuditLog(a);
  }, []);

  /* SAVE */
  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("user_audit", JSON.stringify(auditLog));
  }, [auditLog]);

  /* AUDIT */
  const log = (action, user) => {
    setAuditLog((prev) => [
      {
        id: crypto.randomUUID(),
        action,
        user: user.email,
        time: new Date().toLocaleString(),
      },
      ...prev,
    ]);
  };

  /* ACTIONS */
  const blockUser = (__uid) =>
    setUsers((prev) =>
      prev.map((u) => {
        if (u.__uid === __uid) {
          log("BLOCKED", u);
          return { ...u, status: "blocked" };
        }
        return u;
      })
    );

  const unblockUser = (__uid) =>
    setUsers((prev) =>
      prev.map((u) => {
        if (u.__uid === __uid) {
          log("UNBLOCKED", u);
          return { ...u, status: "active" };
        }
        return u;
      })
    );

  const deleteUser = (__uid) =>
    setUsers((prev) => {
      const u = prev.find((x) => x.__uid === __uid);
      if (u) log("DELETED", u);
      return prev.filter((x) => x.__uid !== __uid);
    });

  const updateUser = (__uid, updates) =>
    setUsers((prev) =>
      prev.map((u) =>
        u.__uid === __uid ? { ...u, ...updates } : u
      )
    );

  return (
    <UserContext.Provider
      value={{
        users,
        auditLog,
        blockUser,
        unblockUser,
        deleteUser,
        updateUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => useContext(UserContext);
