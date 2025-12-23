import { Activity, AlertTriangle, Shield, Database } from 'lucide-react';
import { CONFIG } from '../../../../config';
import { formatPSNR, formatMSE, formatPercentage } from '../../../../utils';
import './MetricsGrid.css';

/**
 * Metrik Kartları Grid Bileşeni
 * Analiz sonuçlarını kart formatında gösterir
 * 
 * @param {Object} props
 * @param {Object} props.metrics - Metrik verileri (psnr, mse, avg_robustness, capacity_used)
 */
const MetricsGrid = ({ metrics }) => {
    if (!metrics) return null;

    const { METRICS } = CONFIG;

    /**
     * PSNR durumunu hesapla
     */
    const getPSNRStatus = (psnr) => {
        if (psnr >= METRICS.PSNR.EXCELLENT) return 'Mükemmel';
        if (psnr >= METRICS.PSNR.GOOD) return 'İyi';
        return 'Düşük';
    };

    /**
     * MSE durumunu hesapla
     */
    const getMSEStatus = (mse) => {
        if (mse < METRICS.MSE.LOW) return 'Çok Düşük';
        if (mse < METRICS.MSE.MEDIUM) return 'Normal';
        return 'Yüksek';
    };

    /**
     * Dayanıklılık durumunu hesapla
     */
    const getRobustnessStatus = (robustness) => {
        if (robustness >= METRICS.ROBUSTNESS.STRONG) return 'Güçlü';
        if (robustness >= METRICS.ROBUSTNESS.MEDIUM) return 'Orta';
        return 'Zayıf';
    };

    const cards = [
        {
            icon: Activity,
            label: 'PSNR',
            value: formatPSNR(metrics.psnr),
            description: 'Görüntü Kalitesi',
            color: 'green',
            status: getPSNRStatus(metrics.psnr || 0)
        },
        {
            icon: AlertTriangle,
            label: 'MSE',
            value: formatMSE(metrics.mse),
            description: 'Hata Oranı',
            color: 'blue',
            status: getMSEStatus(metrics.mse || 0)
        },
        {
            icon: Shield,
            label: 'Dayanıklılık',
            value: formatPercentage(metrics.avg_robustness),
            description: 'Saldırı Direnci',
            color: 'orange',
            status: getRobustnessStatus(metrics.avg_robustness || 0)
        },
        {
            icon: Database,
            label: 'Kapasite',
            value: metrics.capacity_used?.split(' ')[0] || '0/0',
            description: 'Kullanılan/Toplam',
            color: 'purple',
            status: 'bit'
        }
    ];

    return (
        <div className="metrics-grid">
            {cards.map((card, index) => (
                <div key={index} className={`metric-card ${card.color}`}>
                    <div className="metric-icon">
                        <card.icon size={24} />
                    </div>
                    <div className="metric-content">
                        <span className="metric-label">{card.label}</span>
                        <span className="metric-value">{card.value}</span>
                        <span className="metric-description">{card.description}</span>
                    </div>
                    <div className="metric-status">{card.status}</div>
                </div>
            ))}
        </div>
    );
};

export default MetricsGrid;
