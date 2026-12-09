import * as SecureStore from "expo-secure-store";
const TOKEN_KEY = "campus_safety_token";
const USER_KEY = "campus_safety_user";
const DEMO_EMAIL = "student@gmail.com";
const DEMO_PASSWORD = "Student@123";
export async function login(email, password) {
    try {
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail || !password) {
            return {
                success: false,
                message: "Please enter email and password.",
            };
        }
        if (!isValidEmail(cleanEmail)) {
            return {
                success: false,
                message: "Please enter a valid email address.",
            };
        }
        if (password.length < 6) {
            return {
                success: false,
                message: "Password must contain at least 6 characters.",
            };
        }
        // Temporary frontend authentication.
        // Later this will become an API request to the backend.
        if (cleanEmail !== DEMO_EMAIL ||
            password !== DEMO_PASSWORD) {
            return {
                success: false,
                message: "Invalid email or password.",
            };
        }
        const user = {
            id: "student-001",
            name: "Campus Student",
            email: cleanEmail,
        };
        const token = `demo-token-${Date.now()}`;
        await SecureStore.setItemAsync(TOKEN_KEY, token);
        await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
        return {
            success: true,
            message: "Login successful.",
            user,
        };
    }
    catch (error) {
        console.log("Login error:", error);
        return {
            success: false,
            message: "Something went wrong. Please try again.",
        };
    }
}
export async function register(name, email, password, confirmPassword) {
    try {
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        // Name validation
        if (!cleanName) {
            return {
                success: false,
                message: "Please enter your name.",
            };
        }
        if (cleanName.length < 2) {
            return {
                success: false,
                message: "Name must contain at least 2 characters.",
            };
        }
        // Email validation
        if (!cleanEmail) {
            return {
                success: false,
                message: "Please enter your email.",
            };
        }
        if (!isValidEmail(cleanEmail)) {
            return {
                success: false,
                message: "Please enter a valid email address.",
            };
        }
        // Password validation
        const passwordError = validatePassword(password);
        if (passwordError) {
            return {
                success: false,
                message: passwordError,
            };
        }
        // Confirm password
        if (password !== confirmPassword) {
            return {
                success: false,
                message: "Passwords do not match.",
            };
        }
        // Temporary registration.
        // Later this will be sent to the backend.
        const user = {
            id: `student-${Date.now()}`,
            name: cleanName,
            email: cleanEmail,
        };
        const token = `demo-token-${Date.now()}`;
        await SecureStore.setItemAsync(TOKEN_KEY, token);
        await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
        return {
            success: true,
            message: "Registration successful.",
            user,
        };
    }
    catch (error) {
        console.log("Registration error:", error);
        return {
            success: false,
            message: "Registration failed. Please try again.",
        };
    }
}
export async function logout() {
    try {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        await SecureStore.deleteItemAsync(USER_KEY);
    }
    catch (error) {
        console.log("Logout error:", error);
    }
}
export async function getStoredUser() {
    try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        const user = await SecureStore.getItemAsync(USER_KEY);
        if (!token || !user) {
            return null;
        }
        return JSON.parse(user);
    }
    catch (error) {
        console.log("Get stored user error:", error);
        return null;
    }
}
export async function isAuthenticated() {
    try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        return !!token;
    }
    catch (error) {
        console.log("Authentication check error:", error);
        return false;
    }
}
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
function validatePassword(password) {
    if (!password) {
        return "Please enter a password.";
    }
    if (password.length < 6) {
        return "Password must contain at least 6 characters.";
    }
    return null;
}
