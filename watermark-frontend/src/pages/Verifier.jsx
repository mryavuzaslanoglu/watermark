import { useState, useRef, useCallback } from 'react';
import { Upload, Image, X } from 'lucide-react';

// Layout & UI Components
import { PageLayout, Button, Alert, Card } from '../components';

// Feature Components
import { VerificationResult } from '../components/features/verifier';

// Services & Utils
import { uploadImage, extractWatermark } from '../services/api';
import { isValidExtractedMessage } from '../utils';

// Styles
import './Verifier.css';

/**
 * Verifier Sayfası
 * Belge doğrulama ve damga çıkarma ekranı
 */
const Verifier = () => {
    // State
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [result, setResult] = useState({ isValid: null, message: null });
    const [error, setError] = useState(null);

    const fileInputRef = useRef(null);

    /**
     * Dosya seçimi handler
     */
    const handleFileSelect = useCallback((e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setResult({ isValid: null, message: null });
            setError(null);

            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result);
            reader.readAsDataURL(selectedFile);
        }
    }, []);

    /**
     * Sürükle-bırak handler
     */
    const handleDrop = useCallback((e) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            setFile(droppedFile);
            setResult({ isValid: null, message: null });
            setError(null);

            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result);
            reader.readAsDataURL(droppedFile);
        }
    }, []);

    /**
     * Doğrulama işlemi
     */
    const handleVerify = useCallback(async () => {
        if (!file) return;

        setIsVerifying(true);
        setError(null);

        try {
            // 1. Dosyayı yükle
            const uploadResponse = await uploadImage(file);
            const filename = uploadResponse.data.filename;

            // 2. Damgayı çıkar (yüklenen dosyadan doğrudan)
            const extractResponse = await extractWatermark(filename);
            const extractedMessage = extractResponse.data.extracted_message;

            // Mesaj geçerli mi kontrol et
            const isValid = isValidExtractedMessage(extractedMessage);

            setResult({
                isValid,
                message: extractedMessage
            });
        } catch (err) {
            // Damgalı dosya bulunamazsa
            try {
                await uploadImage(file);
                setResult({
                    isValid: false,
                    message: 'Bu belgede damga bulunamadı veya belge damgalanmamış olabilir.'
                });
            } catch (innerErr) {
                setError('Doğrulama sırasında bir hata oluştu.');
                setResult({ isValid: null, message: null });
            }
        } finally {
            setIsVerifying(false);
        }
    }, [file]);

    /**
     * Dosya kaldırma
     */
    const removeFile = useCallback(() => {
        setFile(null);
        setPreview(null);
        setResult({ isValid: null, message: null });
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, []);

    return (
        <PageLayout subtitle="Belge Doğrulama Sistemi">
            <div className="verifier-container">
                {/* Upload Side */}
                <Card title="Belge Yükle" subtitle="Doğrulamak istediğiniz belgeyi yükleyin">
                    <div
                        className={`drop-area ${preview ? 'has-file' : ''}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        onClick={() => !preview && fileInputRef.current?.click()}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".jpg,.jpeg,.png,.bmp"
                            onChange={handleFileSelect}
                            hidden
                        />

                        {!preview ? (
                            <div className="drop-content">
                                <Upload size={48} />
                                <span>Dosya sürükle veya tıkla</span>
                            </div>
                        ) : (
                            <div className="file-preview">
                                <img src={preview} alt="Önizleme" />
                                <button
                                    className="remove-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeFile();
                                    }}
                                    type="button"
                                    aria-label="Dosyayı kaldır"
                                >
                                    <X size={20} />
                                </button>
                                <div className="file-name">
                                    <Image size={16} />
                                    <span>{file?.name}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <Button
                        variant="primary"
                        size="lg"
                        onClick={handleVerify}
                        disabled={!file}
                        isLoading={isVerifying}
                        className="verify-btn"
                    >
                        {isVerifying ? 'Doğrulanıyor...' : 'Belgeyi Doğrula'}
                    </Button>

                    {error && <Alert type="error" message={error} />}
                </Card>

                {/* Result Side */}
                <Card title="Doğrulama Sonucu">
                    <VerificationResult
                        isValid={result.isValid}
                        extractedMessage={result.message}
                        isLoading={isVerifying}
                    />
                </Card>
            </div>
        </PageLayout>
    );
};

export default Verifier;
