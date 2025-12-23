/**
 * Utility fonksiyonları - Formatters
 * Değer formatlama için yardımcı fonksiyonlar
 */

/**
 * Dosya boyutunu okunabilir formata çevirir
 * @param {number} bytes - Byte cinsinden boyut
 * @param {number} decimals - Ondalık basamak sayısı
 * @returns {string} Formatlanmış boyut
 */
export const formatFileSize = (bytes, decimals = 1) => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
};

/**
 * PSNR değerini formatlar
 * @param {number} psnr - PSNR değeri
 * @returns {string} Formatlanmış PSNR
 */
export const formatPSNR = (psnr) => {
    if (psnr === null || psnr === undefined) return '0 dB';
    return `${psnr.toFixed(1)} dB`;
};

/**
 * MSE değerini formatlar
 * @param {number} mse - MSE değeri
 * @returns {string} Formatlanmış MSE
 */
export const formatMSE = (mse) => {
    if (mse === null || mse === undefined) return '0';
    return mse.toFixed(4);
};

/**
 * Yüzde değerini formatlar
 * @param {number} value - Yüzde değeri
 * @returns {string} Formatlanmış yüzde
 */
export const formatPercentage = (value) => {
    if (value === null || value === undefined) return '%0';
    return `%${value.toFixed(1)}`;
};

/**
 * Tarih formatlar
 * @param {Date|string} date - Tarih
 * @returns {string} Formatlanmış tarih
 */
export const formatDate = (date) => {
    return new Intl.DateTimeFormat('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(date));
};
