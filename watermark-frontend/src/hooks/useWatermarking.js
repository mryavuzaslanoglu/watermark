import { useState, useCallback } from 'react';
import {
    uploadImage,
    generateFullReport,
    getUploadedFileUrl,
    getOutputFileUrl
} from '../services/api';

/**
 * Dashboard için damgalama işlemlerini yöneten custom hook
 * State yönetimi ve API çağrılarını encapsulate eder
 */
export const useWatermarking = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [report, setReport] = useState(null);
    const [originalUrl, setOriginalUrl] = useState(null);
    const [watermarkedUrl, setWatermarkedUrl] = useState(null);
    const [error, setError] = useState(null);

    /**
     * Rapor var mı?
     */
    const hasReport = report !== null;

    /**
     * Yükleme ve analiz işlemi
     */
    const processImage = useCallback(async (file, secretMessage) => {
        setIsProcessing(true);
        setError(null);
        setReport(null);

        try {
            // 1. Dosyayı yükle
            const uploadResponse = await uploadImage(file);
            const filename = uploadResponse.data.filename;

            // Orijinal resim URL'ini kaydet
            setOriginalUrl(getUploadedFileUrl(filename));

            // 2. Kapsamlı rapor oluştur
            const reportResponse = await generateFullReport(filename, secretMessage);
            setReport(reportResponse.data);

            // Damgalı resim URL'ini ayarla
            const watermarkedFilename = `report_${filename}`;
            setWatermarkedUrl(getOutputFileUrl(watermarkedFilename));

            return { success: true };
        } catch (err) {
            const errorMessage = err.response?.data?.detail || err.message || 'Bir hata oluştu';
            console.error('İşlem hatası:', err);
            setError(errorMessage);
            return { success: false, error: errorMessage };
        } finally {
            setIsProcessing(false);
        }
    }, []);

    /**
     * Damgalı belgeyi indir
     */
    const downloadWatermarked = useCallback(async () => {
        if (watermarkedUrl) {
            try {
                // Dosyayı fetch ile indir
                const response = await fetch(watermarkedUrl);
                const blob = await response.blob();

                // Blob URL oluştur
                const blobUrl = window.URL.createObjectURL(blob);

                // Gizli bir link oluştur ve tıkla
                const link = document.createElement('a');
                link.href = blobUrl;

                // Dosya adını URL'den çıkar
                const filename = watermarkedUrl.split('/').pop() || 'damgali_belge.png';
                link.download = filename;

                // Link'i DOM'a ekle, tıkla ve kaldır
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                // Blob URL'i temizle
                window.URL.revokeObjectURL(blobUrl);
            } catch (err) {
                console.error('İndirme hatası:', err);
                // Fallback: yeni sekmede aç
                window.open(watermarkedUrl, '_blank');
            }
        }
    }, [watermarkedUrl]);

    /**
     * Hata mesajını temizle
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    /**
     * Tüm state'i sıfırla
     */
    const reset = useCallback(() => {
        setIsProcessing(false);
        setReport(null);
        setOriginalUrl(null);
        setWatermarkedUrl(null);
        setError(null);
    }, []);

    return {
        // State
        isProcessing,
        report,
        originalUrl,
        watermarkedUrl,
        error,
        hasReport,

        // Actions
        processImage,
        downloadWatermarked,
        clearError,
        reset
    };
};

export default useWatermarking;
