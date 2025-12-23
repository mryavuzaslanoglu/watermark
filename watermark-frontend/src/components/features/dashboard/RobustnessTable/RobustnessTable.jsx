import { CheckCircle, XCircle } from 'lucide-react';
import './RobustnessTable.css';

/**
 * Saldırı türü etiketleri
 */
const ATTACK_LABELS = {
    noise: 'Gürültü (Noise)',
    blur: 'Bulanıklaştırma (Blur)',
    compress: 'JPEG Sıkıştırma',
    crop: 'Kırpma (Crop)',
    rotate: 'Döndürme (Rotation)'
};

/**
 * Doğruluk değerine göre renk hesapla
 */
const getAccuracyColor = (accuracy) => {
    if (accuracy >= 85) return '#22c55e';
    if (accuracy >= 70) return '#f97316';
    return '#ef4444';
};

/**
 * Dayanıklılık Tablosu Bileşeni
 * Saldırı testlerinin sonuçlarını tablo formatında gösterir
 * 
 * @param {Object} props
 * @param {Array} props.results - Saldırı test sonuçları
 */
const RobustnessTable = ({ results }) => {
    if (!results || results.length === 0) return null;

    const passedCount = results.filter(r => r.recoverable).length;
    const totalCount = results.length;

    return (
        <div className="robustness-container">
            {/* Header */}
            <div className="table-header">
                <h3>Saldırı Dayanıklılık Testleri</h3>
                <div className="summary-badge">
                    <span className="passed">{passedCount}</span>
                    <span>/</span>
                    <span className="total">{totalCount}</span>
                    <span className="label">Başarılı</span>
                </div>
            </div>

            {/* Table */}
            <div className="table-wrapper">
                <table className="robustness-table">
                    <thead>
                        <tr>
                            <th>Saldırı Tipi</th>
                            <th>Orijinal</th>
                            <th>Çıkarılan</th>
                            <th>BER</th>
                            <th>Doğruluk</th>
                            <th>Durum</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map((result, index) => (
                            <tr
                                key={index}
                                className={result.recoverable ? 'success' : 'failed'}
                            >
                                <td className="attack-type">
                                    {ATTACK_LABELS[result.attack_type] || result.attack_type}
                                </td>
                                <td className="message original">
                                    {result.original}
                                </td>
                                <td className="message extracted">
                                    {result.extracted}
                                </td>
                                <td className="ber">
                                    {result.ber.toFixed(4)}
                                </td>
                                <td className="accuracy">
                                    <div className="accuracy-bar">
                                        <div
                                            className="accuracy-fill"
                                            style={{
                                                width: `${result.accuracy}%`,
                                                background: getAccuracyColor(result.accuracy)
                                            }}
                                        />
                                    </div>
                                    <span>%{result.accuracy.toFixed(1)}</span>
                                </td>
                                <td className="status">
                                    {result.recoverable ? (
                                        <CheckCircle className="icon success" size={20} />
                                    ) : (
                                        <XCircle className="icon failed" size={20} />
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RobustnessTable;
