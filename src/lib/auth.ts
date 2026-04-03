export type AuthUser = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: "Admin" | "Viewer" | "Manager";
};

const USERS_KEY = "admin-dashboard-users";
const SESSION_KEY = "admin-dashboard-session";

export function getUsers(): AuthUser[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem(USERS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
    } catch {
        // ignore
    }
    return [];
}

export function saveUsers(users: AuthUser[]) {
    if (typeof window === "undefined") return;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function ensureSeedUser() {
    const users = getUsers();
    if (users.length === 0) {
        const defaultUser: AuthUser = {
            firstName: "Admin",
            lastName: "User",
            email: "admin@company.com",
            password: "admin1234",
            role: "Admin",
        };
        saveUsers([defaultUser]);
        return [defaultUser];
    }
    return users;
}

export function registerUser(newUser: AuthUser): string | null {
    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === newUser.email.toLowerCase())) {
        return "Email is already registered.";
    }
    const next = [...users, newUser];
    saveUsers(next);
    return null;
}

export function loginUser(email: string, password: string): string | null {
    const users = ensureSeedUser();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return "No account found for this email.";
    if (user.password !== password) return "Invalid password.";
    setSessionUser(user);
    return null;
}

export function setSessionUser(user: AuthUser) {
    if (typeof window === "undefined") return;
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function getSessionUser(): AuthUser | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && parsed.email) return parsed as AuthUser;
    } catch {
        // ignore
    }
    return null;
}

export function clearSession() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(SESSION_KEY);
}
