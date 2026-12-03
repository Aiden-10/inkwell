const TOKEN_KEY = "inkwell_access_token";
const USER_KEY = "inkwell_user";

export function saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

export function saveUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getUser() {
    try {
        const user = JSON.parse(localStorage.getItem(USER_KEY));
        return typeof user?.id === "string" && typeof user.displayName === "string"
            ? { id: user.id, displayName: user.displayName }
            : null;
    } catch {
        return null;
    }
}

export function clearUser() {
    localStorage.removeItem(USER_KEY);
}
