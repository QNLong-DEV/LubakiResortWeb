import { createLocalStore } from './localStore';

// Giỏ hàng chỉ lưu ở trình duyệt và không giữ phòng.
// Phòng chỉ được giữ khi khách bấm thanh toán và đơn PENDING được tạo.
const cartStore = createLocalStore('lubaki_cart', []);

export const useCart = cartStore.useValue;

export const addToCart = (room) => {
    const cart = cartStore.get();
    if (!cart.some((item) => item.id === room.id)) {
        cartStore.set([...cart, room]);
    }
};

export const removeFromCart = (roomIds) => {
    cartStore.set(cartStore.get().filter((item) => !roomIds.includes(item.id)));
};

export const clearCart = () => cartStore.set([]);
