import React, { createContext, useContext, useState, } from "react";
// ============================================================
// CREATE AUTH CONTEXT
// ============================================================
const AuthContext = createContext({
    user: undefined,
    login: async () => {
        return false;
    },
    register: async () => {
        return false;
    },
    logout: () => { },
});
// ============================================================
// AUTH PROVIDER
// ============================================================
export function AuthProvider({ children, }) {
    const [user, setUser] = useState();
    // ============================================================
    // LOGIN
    // ============================================================
    const login = async (email, password) => {
        if (!email || !password) {
            return false;
        }
        setUser({
            name: "Campus Student",
            email: email,
        });
        return true;
    };
    // ============================================================
    // REGISTER
    // ============================================================
    const register = async (name, email, password) => {
        if (!name || !email || !password) {
            return false;
        }
        if (password.length < 6) {
            return false;
        }
        setUser({
            name: name,
            email: email,
        });
        return true;
    };
    // ============================================================
    // LOGOUT
    // ============================================================
    const logout = () => {
        setUser(undefined);
    };
    // ============================================================
    // PROVIDER
    // ============================================================
    return (<AuthContext.Provider value={{
            user,
            login,
            register,
            logout,
        }}>
      {children}
    </AuthContext.Provider>);
}
// ============================================================
// USE AUTH
// ============================================================
export function useAuth() {
    return useContext(AuthContext);
}
