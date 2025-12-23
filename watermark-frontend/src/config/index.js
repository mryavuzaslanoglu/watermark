/**
 * Uygulama Konfigürasyonu
 * Tüm environment değişkenleri ve sabit değerler burada tanımlanır
 */

export const CONFIG = {
    // API Konfigürasyonu
    API: {
        BASE_URL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
        TIMEOUT: 30000,
        ENDPOINTS: {
            UPLOAD: '/api/upload',
            EMBED: '/api/embed',
            EXTRACT: '/api/extract',
            COMPREHENSIVE_REPORT: '/api/comprehensive-report',
            BIT_PLANES: '/api/bit-planes',
            FREQUENCY_COMPARISON: '/api/frequency-comparison',
            CLEAR_ALL: '/api/clear-all'
        }
    },

    // Dosya Yükleme Limitleri
    UPLOAD: {
        MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
        ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/bmp'],
        ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.bmp']
    },

    // Metrik Eşikleri
    METRICS: {
        PSNR: {
            EXCELLENT: 40,
            GOOD: 30
        },
        MSE: {
            LOW: 1,
            MEDIUM: 10
        },
        ROBUSTNESS: {
            STRONG: 85,
            MEDIUM: 70
        }
    },

    // Uygulama Bilgileri
    APP: {
        NAME: 'SpectraGuard',
        DESCRIPTION: 'DCT Tabanlı Dijital Damgalama Sistemi',
        YEAR: 2025
    }
};

export default CONFIG;
