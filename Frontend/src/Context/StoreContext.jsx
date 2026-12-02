/* eslint-disable react/prop-types */
import { createContext, useCallback, useEffect, useState } from "react";
import axios from "axios";

export const StoreContext = createContext(null);

const resolveApiUrl = () => {
    const envUrl = import.meta.env.VITE_API_URL;
    if (envUrl && envUrl.trim()) {
        return envUrl.trim().replace(/\/+$/, "");
    }
    if (typeof window !== "undefined" && window.location.hostname === "localhost") {
        return "http://localhost:4000";
    }
    return "https://food-delivery-app-backend-aqwm.onrender.com";
};

const PROMO_RULES = {
    FIRE10: { type: "percent", value: 10, label: "10% off" },
    WELCOME20: { type: "percent", value: 20, label: "20% off" },
    FREEDEL: { type: "free_delivery", value: 2, label: "Free delivery" },
};

const StoreContextProvider = (props) => {
    const [cartItems, setCartItems] = useState({});
    const url = resolveApiUrl();
    const [token, setToken] = useState(() => localStorage.getItem("token") || "");
    const [user, setUser] = useState(null);
    const [food_list, setFoodList] = useState([]);
    const [isLoadingFoods, setIsLoadingFoods] = useState(true);
    const [foodError, setFoodError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [promoCode, setPromoCode] = useState("");
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = "info") => {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3200);
    }, []);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const addToCart = async (itemId) => {
        setCartItems((prev) => ({
            ...prev,
            [itemId]: (prev[itemId] || 0) + 1,
        }));

        if (token) {
            try {
                await axios.post(
                    `${url}/api/cart/add`,
                    { itemId },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (error) {
                console.error("Error adding to cart:", error);
            }
        }
    };

    const removeFromCart = async (itemId) => {
        setCartItems((prev) => {
            const current = prev[itemId] || 0;
            if (current <= 1) {
                const updated = { ...prev };
                delete updated[itemId];
                return updated;
            }
            return { ...prev, [itemId]: current - 1 };
        });

        if (token) {
            try {
                await axios.post(
                    `${url}/api/cart/remove`,
                    { itemId },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (error) {
                console.error("Error removing from cart:", error);
            }
        }
    };

    const deleteFromCart = async (itemId) => {
        setCartItems((prev) => {
            const updated = { ...prev };
            delete updated[itemId];
            return updated;
        });

        if (token) {
            try {
                await axios.post(
                    `${url}/api/cart/delete`,
                    { itemId },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (error) {
                console.error("Error deleting item from cart:", error);
            }
        }
    };

    const clearCartState = useCallback(() => {
        setCartItems({});
        setPromoCode("");
    }, []);

    const getTotalCartCount = () => {
        let count = 0;
        for (const itemId in cartItems) {
            if (cartItems[itemId] > 0 && food_list.some((f) => f._id === itemId)) {
                count += cartItems[itemId];
            }
        }
        return count;
    };

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                const itemInfo = food_list.find((product) => product._id === item);
                if (itemInfo) {
                    totalAmount += itemInfo.price * cartItems[item];
                }
            }
        }
        return Number(totalAmount.toFixed(2));
    };

    const getDeliveryFee = () => {
        const subtotal = getTotalCartAmount();
        if (subtotal === 0) return 0;
        if (promoCode && PROMO_RULES[promoCode]?.type === "free_delivery") return 0;
        return 2;
    };

    const getDiscountAmount = () => {
        const subtotal = getTotalCartAmount();
        if (subtotal === 0 || !promoCode) return 0;
        const rule = PROMO_RULES[promoCode];
        if (!rule || rule.type !== "percent") return 0;
        return Number(((subtotal * rule.value) / 100).toFixed(2));
    };

    const getFinalTotal = () => {
        const subtotal = getTotalCartAmount();
        if (subtotal === 0) return 0;
        return Number(Math.max(1, subtotal - getDiscountAmount() + getDeliveryFee()).toFixed(2));
    };

    const applyPromoCode = async (rawCode) => {
        const normalized = (rawCode || "").trim().toUpperCase();
        if (!normalized) {
            showToast("Please enter a promo code", "error");
            return false;
        }
        try {
            const response = await axios.post(`${url}/api/order/promo`, { code: normalized });
            if (response.data.success) {
                setPromoCode(normalized);
                showToast(`Promo code ${normalized} applied!`, "success");
                return true;
            }
            showToast(response.data.message || "Invalid promo code", "error");
            return false;
        } catch (error) {
            if (PROMO_RULES[normalized]) {
                setPromoCode(normalized);
                showToast(`Promo code ${normalized} applied!`, "success");
                return true;
            }
            showToast("Could not validate promo code", "error");
            return false;
        }
    };

    const removePromoCode = () => {
        setPromoCode("");
        showToast("Promo code removed", "info");
    };

    const fetchFoodList = useCallback(async () => {
        setIsLoadingFoods(true);
        setFoodError("");
        try {
            const response = await axios.get(`${url}/api/food/list`, { timeout: 25000 });
            if (response.data.success && Array.isArray(response.data.data)) {
                setFoodList(response.data.data);
            } else {
                setFoodError("Unable to load menu items right now.");
            }
        } catch (error) {
            console.error("Error fetching food list:", error);
            setFoodError("Server is waking up or unreachable. Please retry in a moment.");
        } finally {
            setIsLoadingFoods(false);
        }
    }, [url]);

    const loadCartData = useCallback(
        async (activeToken) => {
            if (!activeToken) return;
            try {
                const response = await axios.post(
                    `${url}/api/cart/get`,
                    {},
                    { headers: { Authorization: `Bearer ${activeToken}` } }
                );
                if (response.data.success) {
                    setCartItems(response.data.cartData || {});
                }
            } catch (error) {
                if (error.response?.status === 401 || error.response?.status === 403) {
                    localStorage.removeItem("token");
                    setToken("");
                    setUser(null);
                } else {
                    console.error("Error loading cart data:", error);
                }
            }
        },
        [url]
    );

    const fetchUserProfile = useCallback(
        async (activeToken) => {
            if (!activeToken) return;
            try {
                const response = await axios.get(`${url}/api/user/profile`, {
                    headers: { Authorization: `Bearer ${activeToken}` },
                });
                if (response.data.success) {
                    setUser(response.data.user);
                }
            } catch (error) {
                console.error("Error fetching user profile:", error);
            }
        },
        [url]
    );

    const syncGuestCartOnLogin = useCallback(
        async (newToken, guestCart) => {
            const entries = Object.entries(guestCart || {}).filter(([, qty]) => qty > 0);
            for (const [itemId, qty] of entries) {
                for (let i = 0; i < qty; i += 1) {
                    try {
                        await axios.post(
                            `${url}/api/cart/add`,
                            { itemId },
                            { headers: { Authorization: `Bearer ${newToken}` } }
                        );
                    } catch (error) {
                        console.error("Error syncing guest cart:", error);
                    }
                }
            }
            await loadCartData(newToken);
            await fetchUserProfile(newToken);
        },
        [url, loadCartData, fetchUserProfile]
    );

    const logout = useCallback(() => {
        localStorage.removeItem("token");
        setToken("");
        setUser(null);
        setCartItems({});
        setPromoCode("");
        showToast("Signed out successfully", "info");
    }, [showToast]);

    useEffect(() => {
        async function loadData() {
            await fetchFoodList();
            const storedToken = localStorage.getItem("token");
            if (storedToken) {
                setToken(storedToken);
                await Promise.all([loadCartData(storedToken), fetchUserProfile(storedToken)]);
            }
        }
        loadData();
    }, [fetchFoodList, loadCartData, fetchUserProfile]);

    const contextValue = {
        food_list,
        isLoadingFoods,
        foodError,
        fetchFoodList,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        deleteFromCart,
        clearCartState,
        getTotalCartCount,
        getTotalCartAmount,
        getDeliveryFee,
        getDiscountAmount,
        getFinalTotal,
        promoCode,
        promoRules: PROMO_RULES,
        applyPromoCode,
        removePromoCode,
        searchQuery,
        setSearchQuery,
        url,
        token,
        setToken,
        user,
        setUser,
        loadCartData,
        fetchUserProfile,
        syncGuestCartOnLogin,
        logout,
        toasts,
        showToast,
        dismissToast,
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;
