/**
 * Utility fonksiyonları - Validators
 * Validasyon için yardımcı fonksiyonlar
 */

import { CONFIG } from '../config';

/**
 * Dosya tipi validasyonu
 * @param {File} file - Dosya objesi
 * @returns {boolean} Geçerli mi
 */
export const isValidFileType = (file) => {
    if (!file) return false;
    return CONFIG.UPLOAD.ALLOWED_TYPES.includes(file.type);
};

/**
 * Dosya boyutu validasyonu
 * @param {File} file - Dosya objesi
 * @returns {boolean} Geçerli mi
 */
export const isValidFileSize = (file) => {
    if (!file) return false;
    return file.size <= CONFIG.UPLOAD.MAX_FILE_SIZE;
};

/**
 * Gizli mesaj validasyonu
 * @param {string} message - Gizli mesaj
 * @returns {Object} Validasyon sonucu
 */
export const validateSecretMessage = (message) => {
    if (!message || message.trim().length === 0) {
        return {
            isValid: false,
            error: 'Gizli mesaj boş olamaz.'
        };
    }

    if (message.trim().length < 3) {
        return {
            isValid: false,
            error: 'Gizli mesaj en az 3 karakter olmalıdır.'
        };
    }

    return { isValid: true, error: null };
};

/**
 * Çıkarılan mesajın geçerli olup olmadığını kontrol eder
 * @param {string} message - Çıkarılan mesaj
 * @returns {boolean} Geçerli damga mı
 */
export const isValidExtractedMessage = (message) => {
    if (!message) return false;

    return message !== "OKUNAMADI" &&
        !message.includes("...") &&
        message.length > 3;
};
