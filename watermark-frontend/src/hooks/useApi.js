import { useState, useCallback } from 'react';

/**
 * API isteklerini yöneten generic custom hook
 * Loading, error ve data state'lerini yönetir
 * 
 * @returns {Object} Hook state ve metodları
 */
export const useApi = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);

    /**
     * API isteği yapar ve state'leri yönetir
     * @param {Function} apiCall - API çağrısı yapan async fonksiyon
     * @param {Object} options - Ek seçenekler
     */
    const execute = useCallback(async (apiCall, options = {}) => {
        const {
            onSuccess,
            onError,
            resetOnStart = true
        } = options;

        try {
            setIsLoading(true);
            if (resetOnStart) {
                setError(null);
            }

            const result = await apiCall();
            setData(result);
            onSuccess?.(result);
            return { success: true, data: result };
        } catch (err) {
            const errorMessage = err.response?.data?.detail ||
                err.message ||
                'Bir hata oluştu';
            setError(errorMessage);
            onError?.(errorMessage);
            return { success: false, error: errorMessage };
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * State'leri sıfırla
     */
    const reset = useCallback(() => {
        setIsLoading(false);
        setError(null);
        setData(null);
    }, []);

    /**
     * Sadece hata state'ini sıfırla
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        isLoading,
        error,
        data,
        execute,
        reset,
        clearError,
        setError,
        setData
    };
};

export default useApi;
