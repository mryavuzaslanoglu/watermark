import { useState, useRef, useCallback } from 'react';
import { CONFIG } from '../config';

/**
 * Dosya yükleme işlemlerini yöneten custom hook
 * @param {Object} options - Hook seçenekleri
 * @param {Function} options.onFileSelect - Dosya seçildiğinde çağrılacak callback
 * @param {Function} options.onError - Hata durumunda çağrılacak callback
 * @returns {Object} Hook state ve metodları
 */
export const useFileUpload = ({ onFileSelect, onError } = {}) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);

    const { MAX_FILE_SIZE, ALLOWED_TYPES } = CONFIG.UPLOAD;

    /**
     * Dosya validasyonu yapar
     */
    const validateFile = useCallback((selectedFile) => {
        if (!selectedFile) {
            return { isValid: false, error: 'Dosya seçilmedi.' };
        }

        if (!ALLOWED_TYPES.includes(selectedFile.type)) {
            return {
                isValid: false,
                error: 'Sadece JPG, PNG ve BMP formatları desteklenir.'
            };
        }

        if (selectedFile.size > MAX_FILE_SIZE) {
            return {
                isValid: false,
                error: `Dosya boyutu ${MAX_FILE_SIZE / (1024 * 1024)}MB'dan küçük olmalıdır.`
            };
        }

        return { isValid: true, error: null };
    }, [MAX_FILE_SIZE, ALLOWED_TYPES]);

    /**
     * Dosyayı önizleme için okur
     */
    const readFileAsPreview = useCallback((file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }, []);

    /**
     * Dosya seçimi ve validasyonu
     */
    const handleFile = useCallback(async (selectedFile) => {
        setError(null);

        const validation = validateFile(selectedFile);
        if (!validation.isValid) {
            setError(validation.error);
            onError?.(validation.error);
            return false;
        }

        try {
            const previewUrl = await readFileAsPreview(selectedFile);
            setFile(selectedFile);
            setPreview(previewUrl);
            onFileSelect?.(selectedFile, previewUrl);
            return true;
        } catch (err) {
            const errorMsg = 'Dosya okuma hatası.';
            setError(errorMsg);
            onError?.(errorMsg);
            return false;
        }
    }, [validateFile, readFileAsPreview, onFileSelect, onError]);

    /**
     * Sürükle-bırak event handler'ları
     */
    const dragHandlers = {
        onDragOver: (e) => {
            e.preventDefault();
            setIsDragging(true);
        },
        onDragLeave: (e) => {
            e.preventDefault();
            setIsDragging(false);
        },
        onDrop: (e) => {
            e.preventDefault();
            setIsDragging(false);
            const droppedFile = e.dataTransfer.files[0];
            handleFile(droppedFile);
        }
    };

    /**
     * Input change handler
     */
    const handleInputChange = (e) => {
        const selectedFile = e.target.files[0];
        handleFile(selectedFile);
    };

    /**
     * Dosya kaldırma
     */
    const removeFile = useCallback(() => {
        setFile(null);
        setPreview(null);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, []);

    /**
     * Input'u programatik olarak aç
     */
    const openFileDialog = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    return {
        // State
        file,
        preview,
        isDragging,
        error,
        fileInputRef,

        // Methods
        handleFile,
        handleInputChange,
        removeFile,
        openFileDialog,
        setError,

        // Event handlers
        dragHandlers
    };
};

export default useFileUpload;
