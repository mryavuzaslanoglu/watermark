import { useState } from 'react';
import { BarChart2, Zap, Layers } from 'lucide-react';
import './AnalysisCharts.css';

/**
 * Tab içerik yapılandırması
 */
const TAB_CONFIG = [
    {
        id: 'histogram',
        icon: BarChart2,
        label: 'Histogram'
    },
    {
        id: 'frequency',
        icon: Zap,
        label: 'Frekans'
    },
    {
        id: 'bitplane',
        icon: Layers,
        label: 'Bit Düzlemi'
    }
];

/**
 * Analiz Grafikleri Bileşeni
 * Tab yapısında histogram, frekans ve bit düzlemi analizlerini gösterir
 * 
 * @param {Object} props
 * @param {Object} props.charts - Chart verileri (base64 encoded)
 */
const AnalysisCharts = ({ charts }) => {
    const [activeTab, setActiveTab] = useState(0);

    if (!charts) return null;

    /**
     * Histogram Tab İçeriği
     */
    const renderHistogram = () => (
        <div className="chart-grid">
            <div className="chart-item">
                <h4>Orijinal Histogram</h4>
                {charts.hist_original && (
                    <img
                        src={`data:image/png;base64,${charts.hist_original}`}
                        alt="Orijinal Histogram"
                    />
                )}
            </div>
            <div className="chart-item">
                <h4>Damgalı Histogram</h4>
                {charts.hist_watermarked && (
                    <img
                        src={`data:image/png;base64,${charts.hist_watermarked}`}
                        alt="Damgalı Histogram"
                    />
                )}
            </div>
        </div>
    );

    /**
     * Frekans Tab İçeriği
     */
    const renderFrequency = () => (
        <div className="chart-single">
            <h4>FFT vs DCT Karşılaştırması</h4>
            {charts.freq_comparison && (
                <img
                    src={`data:image/png;base64,${charts.freq_comparison}`}
                    alt="Frekans Analizi"
                />
            )}
        </div>
    );

    /**
     * Bit Düzlemi Tab İçeriği
     */
    const renderBitPlanes = () => (
        <div className="bit-planes-grid">
            <h4>Bit Düzlemi Analizi (LSB → MSB)</h4>
            <div className="planes-container">
                {charts.bit_planes?.map((plane, index) => (
                    <div key={index} className="plane-item">
                        <span className="plane-label">Bit {index}</span>
                        <img
                            src={`data:image/png;base64,${plane}`}
                            alt={`Bit Plane ${index}`}
                        />
                    </div>
                ))}
            </div>
        </div>
    );

    // Tab içeriklerini eşle
    const tabContents = [renderHistogram, renderFrequency, renderBitPlanes];

    return (
        <div className="analysis-charts-container">
            {/* Tab Header */}
            <div className="tabs-header">
                {TAB_CONFIG.map((tab, index) => (
                    <button
                        key={tab.id}
                        className={`tab-btn ${activeTab === index ? 'active' : ''}`}
                        onClick={() => setActiveTab(index)}
                        type="button"
                    >
                        <tab.icon size={18} />
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {tabContents[activeTab]()}
            </div>
        </div>
    );
};

export default AnalysisCharts;
