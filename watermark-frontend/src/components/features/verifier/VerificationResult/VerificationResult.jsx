import { CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import './VerificationResult.css';

/**
 * Doğrulama Sonucu Bileşeni
 * Belge doğrulama sonucunu görsel olarak gösterir
 * 
 * @param {Object} props
 * @param {boolean|null} props.isValid - Geçerli mi (null = henüz doğrulanmadı)
 * @param {string} props.extractedMessage - Çıkarılan mesaj
 * @param {boolean} props.isLoading - Yükleniyor durumu
 */
const VerificationResult = ({ isValid, extractedMessage, isLoading }) => {
    // Loading State
    if (isLoading) {
        return (
            <div className="verification-result loading">
                <div className="spinner" />
                <h2>Doğrulanıyor...</h2>
                <p>Belge analiz ediliyor</p>
            </div>
        );
    }

    // Pending State (henüz yükleme yapılmadı)
    if (isValid === null || isValid === undefined) {
        return (
            <div className="verification-result pending">
                <HelpCircle size={80} />
                <h2>Belge Yükleyin</h2>
                <p>Doğrulamak istediğiniz belgeyi yükleyin</p>
            </div>
        );
    }

    // Result State
    return (
        <div className={`verification-result ${isValid ? 'valid' : 'invalid'}`}>
            {isValid ? (
                <>
                    <CheckCircle size={100} className="result-icon" />
                    <h2>Belge Orijinal</h2>
                    <p>Bu belge doğrulanmış ve güvenilir bir kaynaktan gelmektedir.</p>
                </>
            ) : (
                <>
                    <XCircle size={100} className="result-icon" />
                    <h2>Belge Doğrulanamadı</h2>
                    <p>Bu belgede geçerli bir damga bulunamadı veya belge değiştirilmiş olabilir.</p>
                </>
            )}

            {/* Extracted Message */}
            {extractedMessage && (
                <div className="extracted-message">
                    <span className="label">Çıkarılan Mesaj:</span>
                    <span className="message">{extractedMessage}</span>
                </div>
            )}
        </div>
    );
};

export default VerificationResult;
