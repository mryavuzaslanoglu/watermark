/**
 * API Servisi
 * Tüm backend API çağrıları burada merkezi olarak yönetilir
 */

import axios from 'axios';
import { CONFIG } from '../config';

const { API } = CONFIG;

/**
 * Axios instance - varsayılan konfigürasyonla
 */
const apiClient = axios.create({
    baseURL: API.BASE_URL,
    timeout: API.TIMEOUT,
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});

/**
 * Request interceptor - hata loglama için
 */
apiClient.interceptors.request.use(
    (config) => {
        // İstek öncesi loglama veya token ekleme yapılabilir
        console.debug(`[API] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        console.error('[API] Request Error:', error);
        return Promise.reject(error);
    }
);

/**
 * Response interceptor - hata işleme
 */
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('[API] Response Error:', error.response?.data || error.message);
        return Promise.reject(error);
    }
);

// ============================================
// Dosya İşlemleri
// ============================================

/**
 * Resim yükle
 * @param {File} file - Yüklenecek dosya
 */
export const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(API.ENDPOINTS.UPLOAD, formData);
};

// ============================================
// Damgalama İşlemleri
// ============================================

/**
 * Damga göm (embed)
 * @param {string} filename - Dosya adı
 * @param {string} secretMessage - Gizli mesaj
 * @param {boolean} useSegmentation - Segmentasyon kullanılsın mı
 */
export const embedWatermark = async (filename, secretMessage, useSegmentation = false) => {
    const formData = new FormData();
    formData.append('filename', filename);
    formData.append('secret_message', secretMessage);
    formData.append('use_segmentation', useSegmentation);
    return apiClient.post(API.ENDPOINTS.EMBED, formData);
};

/**
 * Damga çıkar (extract)
 * @param {string} filename - Dosya adı
 */
export const extractWatermark = async (filename) => {
    const formData = new FormData();
    formData.append('filename', filename);
    return apiClient.post(API.ENDPOINTS.EXTRACT, formData);
};

// ============================================
// Analiz ve Raporlama
// ============================================

/**
 * Kapsamlı rapor oluştur (Dashboard için)
 * @param {string} filename - Dosya adı
 * @param {string} secretMessage - Gizli mesaj
 */
export const generateFullReport = async (filename, secretMessage) => {
    const formData = new FormData();
    formData.append('filename', filename);
    formData.append('secret_message', secretMessage);
    return apiClient.post(API.ENDPOINTS.COMPREHENSIVE_REPORT, formData);
};

/**
 * Bit düzlemi analizi
 * @param {string} filename - Dosya adı
 */
export const getBitPlanes = async (filename) => {
    return apiClient.get(`${API.ENDPOINTS.BIT_PLANES}/${filename}`);
};

/**
 * Frekans karşılaştırması
 * @param {string} filename - Dosya adı
 */
export const getFrequencyComparison = async (filename) => {
    return apiClient.get(`${API.ENDPOINTS.FREQUENCY_COMPARISON}/${filename}`);
};

// ============================================
// Yönetim
// ============================================

/**
 * Tüm dosyaları temizle (Geliştirme için)
 */
export const clearAllFiles = async () => {
    return apiClient.delete(API.ENDPOINTS.CLEAR_ALL);
};

// ============================================
// URL Helpers
// ============================================

/**
 * Yüklenen dosya URL'ini oluştur
 * @param {string} filename - Dosya adı
 */
export const getUploadedFileUrl = (filename) => {
    return `${API.BASE_URL}/uploads/${filename}`;
};

/**
 * Çıktı dosyası URL'ini oluştur
 * @param {string} filename - Dosya adı
 */
export const getOutputFileUrl = (filename) => {
    return `${API.BASE_URL}/outputs/${filename}`;
};

export default apiClient;
