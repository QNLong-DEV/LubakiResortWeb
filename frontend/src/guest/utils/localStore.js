import { useSyncExternalStore } from 'react';

// Kho dữ liệu nhỏ lưu ở localStorage, các component dùng chung sẽ tự cập nhật khi dữ liệu đổi
export const createLocalStore = (key, initialValue) => {
    const listeners = new Set();

    const read = () => {
        try {
            const saved = localStorage.getItem(key);
            return saved === null ? initialValue : JSON.parse(saved);
        } catch {
            return initialValue;
        }
    };

    let current = read();

    const set = (value) => {
        current = value;
        if (value === initialValue) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, JSON.stringify(value));
        }
        listeners.forEach((listener) => listener());
    };

    const subscribe = (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };

    return {
        get: () => current,
        set,
        useValue: () => useSyncExternalStore(subscribe, () => current),
    };
};
