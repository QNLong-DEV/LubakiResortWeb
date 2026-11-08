import { useEffect, useSyncExternalStore } from 'react';
import { getErrorMessage } from '../api/client';
import { fetchServices } from '../api/serviceApi';

// Danh sách dịch vụ giữ trong bộ nhớ, các màn hình dùng chung một lần gọi API (cùng mẫu với useRooms)
let state = { services: [], loading: false, loaded: false, error: '' };
const listeners = new Set();
let request = null;

const setState = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const loadServices = (force = false) => {
    if (request && !force) return request;

    setState({ loading: true, error: '' });
    request = fetchServices()
        .then((services) => setState({ services, loading: false, loaded: true }))
        .catch((error) => {
            request = null; // cho phép thử lại
            setState({ loading: false, error: getErrorMessage(error, 'Không tải được danh sách dịch vụ.') });
        });
    return request;
};

// { services, serviceTypes, loading, error, reload }. serviceTypes: [{ id, name }] lấy từ chính danh sách dịch vụ
export const useServices = () => {
    const snapshot = useSyncExternalStore(subscribe, () => state);

    useEffect(() => {
        if (!state.loaded) loadServices();
    }, []);

    const serviceTypes = [];
    snapshot.services.forEach((service) => {
        if (!serviceTypes.some((type) => type.id === service.serviceTypeId)) {
            serviceTypes.push({ id: service.serviceTypeId, name: service.serviceTypeName });
        }
    });

    return {
        services: snapshot.services,
        serviceTypes,
        loading: snapshot.loading || (!snapshot.loaded && !snapshot.error),
        error: snapshot.error,
        reload: () => loadServices(true),
    };
};
