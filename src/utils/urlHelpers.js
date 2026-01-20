// Все возможные параметры фильтров
export const FILTER_PARAMS = {
    media_type: '',
    product_type: '',
    group: '', 
    search: '',
    sort: '',
    pagination_page: '1'
};

// Чтение всех параметров
export function useAllParams() {
    const query = new URLSearchParams(window.location.search);
    const params = {};
    
    Object.keys(FILTER_PARAMS).forEach(key => {
        params[key] = query.get(key) || FILTER_PARAMS[key];
    });
    
    return params;
}

// Обновление конкретных параметров
export function updateParams(updatedParams) {
    const url = new URL(window.location);
    
    Object.keys(updatedParams).forEach(key => {
        const value = updatedParams[key];
        
        if (value && value !== FILTER_PARAMS[key]) {
            url.searchParams.set(key, value);
        } else {
            url.searchParams.delete(key);
        }
    });
    
    window.history.pushState({}, '', url);
    
    // Возвращаем актуальные параметры
    const query = new URLSearchParams(window.location.search);
    const params = {};
    Object.keys(FILTER_PARAMS).forEach(key => {
        params[key] = query.get(key) || FILTER_PARAMS[key];
    });
    return params;
}