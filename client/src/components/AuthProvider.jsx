import { useState } from "react";
import { AuthContext } from "../lib/auth-context";
import { clearToken, clearUser, getToken, getUser, saveToken, saveUser } from "../lib/auth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => getToken() ? getUser() : null);

    function signIn({ accessToken, user }) {
        saveToken(accessToken);
        saveUser(user);
        setUser(user);
    }

    function signOut() {
        clearToken();
        clearUser();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}
