import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getEffectiveDailyPrice } from '../lib/format';

const STORAGE_KEY = 'alorent_cart_v1';

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const [state, setState] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                return {
                    items: Array.isArray(parsed.items) ? parsed.items : [],
                    durationDays: Number(parsed.durationDays) >= 1 ? Number(parsed.durationDays) : 1,
                    startDate: parsed.startDate || '',
                };
            }
        } catch {
            // ignore storage errors
        }
        return { items: [], durationDays: 1, startDate: '' };
    });

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // ignore storage errors
        }
    }, [state]);

    const addItem = (item, qty = 1, customDays = null, customStartDate = null) => {
        if (!item?.is_available) return;
        setState((prev) => {
            const existing = prev.items.find((i) => i.id === item.id);
            const maxStock = Math.max(1, Number(item.stock_qty) || 1);
            let nextItems;
            if (existing) {
                nextItems = prev.items.map((i) =>
                    i.id === item.id ? { ...i, quantity: Math.min(maxStock, i.quantity + qty) } : i
                );
            } else {
                nextItems = [
                    ...prev.items,
                    {
                        id: item.id,
                        name: item.name,
                        slug: item.slug,
                        item_code: item.item_code,
                        category: item.category?.name || 'Alat',
                        unit: item.unit || 'Pcs',
                        daily_price: getEffectiveDailyPrice(item),
                        stock_qty: maxStock,
                        image_path: item.image_path,
                        quantity: Math.min(maxStock, Math.max(1, qty)),
                    },
                ];
            }

            return {
                items: nextItems,
                durationDays: customDays ? Math.max(1, Number(customDays)) : prev.durationDays,
                startDate: customStartDate !== null ? customStartDate : prev.startDate,
            };
        });
    };

    const updateQuantity = (itemId, quantity) => {
        setState((prev) => ({
            ...prev,
            items: prev.items
                .map((i) =>
                    i.id === itemId
                        ? { ...i, quantity: Math.min(i.stock_qty, Math.max(0, Number(quantity) || 0)) }
                        : i
                )
                .filter((i) => i.quantity > 0),
        }));
    };

    const removeItem = (itemId) => {
        setState((prev) => ({
            ...prev,
            items: prev.items.filter((i) => i.id !== itemId),
        }));
    };

    const setDurationDays = (days) => {
        setState((prev) => ({
            ...prev,
            durationDays: Math.min(90, Math.max(1, Number(days) || 1)),
        }));
    };

    const setStartDate = (date) => {
        setState((prev) => ({ ...prev, startDate: date }));
    };

    const clearCart = () => {
        setState({ items: [], durationDays: 1, startDate: '' });
    };

    const value = useMemo(() => {
        const totalUnits = state.items.reduce((sum, i) => sum + i.quantity, 0);
        const dailyTotal = state.items.reduce((sum, i) => sum + i.daily_price * i.quantity, 0);
        const estimatedTotal = dailyTotal * state.durationDays;

        return {
            items: state.items,
            durationDays: state.durationDays,
            startDate: state.startDate,
            totalUnits,
            dailyTotal,
            estimatedTotal,
            addItem,
            updateQuantity,
            removeItem,
            setDurationDays,
            setStartDate,
            clearCart,
        };
    }, [state]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    return ctx;
}
