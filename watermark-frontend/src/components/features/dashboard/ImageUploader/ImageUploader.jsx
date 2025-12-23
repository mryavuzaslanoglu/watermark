import { useState, useRef } from 'react';
import { Upload, Image, X, Loader2 } from 'lucide-react';
import { useFileUpload } from '../../../../hooks';
import { Alert } from '../../../ui';
import './ImageUploader.css';

/**
 * Resim Yükleyici Bileşeni
 * Sürükle-bırak ve tıkla-seç destekli resim yükleme arayüzü
 * 
 * @param {Object} props
 * @param {Function} props.onUploadComplete - Yükleme tamamlandığında çağrılır
 * @param {Function} props.onFileSelect - Dosya seçildiğinde çağrılır
 */
const ImageUploader = ({ onUploadComplete, onFileSelect }) => {
    const [secretMessage, setSecretMessage] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const {
        file,
        preview,
        isDragging,
        error,
        fileInputRef,
        handleInputChange,
        removeFile,
        openFileDialog,
        dragHandlers,
        setError
    } = useFileUpload({ onFileSelect });

    const handleSubmit = async () => {
        if (!file || !secretMessage.trim()) {
            setError('Lütfen bir dosya seçin ve gizli mesaj girin.');
            return;
        }

        setIsUploading(true);
        setError(null);

        try {
            if (onUploadComplete) {
                await onUploadComplete(file, secretMessage);
            }
        } catch (err) {
            setError(err.message || 'Yükleme sırasında bir hata oluştu.');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="uploader-container">
            {/* Dropzone */}
            <div
                className={`dropzone ${isDragging ? 'dragging' : ''} ${preview ? 'has-file' : ''}`}
                {...dragHandlers}
                onClick={() => !preview && openFileDialog()}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.bmp"
                    onChange={handleInputChange}
                    className="file-input"
                />

                {!preview ? (
                    <div className="dropzone-content">
                        <div className="upload-icon">
                            <Upload size={48} />
                        </div>
                        <h3>Dosya Sürükle & Bırak</h3>
                        <p>veya tıklayarak seç</p>
                        <span className="supported-formats">
                            JPG, PNG, BMP (Max: 10MB)
                        </span>
                    </div>
                ) : (
                    <div className="preview-container">
                        <img
                            src={preview}
                            alt="Önizleme"
                            className="preview-image"
                        />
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
                        <div className="file-info">
                            <Image size={16} />
                            <span>{file?.name}</span>
                            <span className="file-size">
                                ({(file?.size / 1024).toFixed(1)} KB)
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Secret Message Input */}
            <div className="message-input-container">
                <label htmlFor="secretMessage">Gizli Mesaj</label>
                <input
                    id="secretMessage"
                    type="text"
                    placeholder="Örn: TC:12345678901 veya OgrenciNo:2025"
                    value={secretMessage}
                    onChange={(e) => setSecretMessage(e.target.value)}
                    className="message-input"
                />
            </div>

            {/* Error Alert */}
            {error && (
                <Alert type="error" message={error} />
            )}

            {/* Submit Button */}
            <button
                className="submit-btn"
                onClick={handleSubmit}
                disabled={!file || !secretMessage.trim() || isUploading}
                type="button"
            >
                {isUploading ? (
                    <>
                        <Loader2 className="spin" size={20} />
                        <span>İşleniyor...</span>
                    </>
                ) : (
                    <>
                        <Upload size={20} />
                        <span>Damgala ve Analiz Et</span>
                    </>
                )}
            </button>
        </div>
    );
};

export default ImageUploader;
