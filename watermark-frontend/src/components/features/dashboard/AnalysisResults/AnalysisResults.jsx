import { Download } from 'lucide-react';
import { Button, Card } from '../../../ui';
import MetricsGrid from '../MetricsGrid';
import BeforeAfterSlider from '../BeforeAfterSlider';
import SegmentationMask from '../SegmentationMask';
import AnalysisCharts from '../AnalysisCharts';
import RobustnessTable from '../RobustnessTable';
import './AnalysisResults.css';

/**
 * Analiz Sonuçları Bileşeni
 * Damgalama sonrası tüm analiz verilerini gösterir
 * 
 * @param {Object} props
 * @param {Object} props.report - Rapor verisi
 * @param {string} props.originalUrl - Orijinal görsel URL
 * @param {string} props.watermarkedUrl - Damgalı görsel URL
 * @param {Function} props.onDownload - İndirme callback
 */
const AnalysisResults = ({
    report,
    originalUrl,
    watermarkedUrl,
    onDownload
}) => {
    if (!report) return null;

    // Chart verilerini hazırla
    const chartData = {
        hist_original: report.embed_metrics?.hist_original,
        hist_watermarked: report.embed_metrics?.hist_watermarked,
        freq_comparison: report.freq_comparison,
        bit_planes: report.bit_planes
    };

    // Mask verisini al
    const maskData = report.mask_visual || report.embed_metrics?.mask_visual;

    return (
        <div className="analysis-results">
            {/* Header */}
            <header className="results-header">
                <h2>Analiz Sonuçları</h2>
                <Button
                    variant="secondary"
                    icon={Download}
                    onClick={onDownload}
                >
                    Damgalı Belgeyi İndir
                </Button>
            </header>

            {/* Metrics */}
            <MetricsGrid metrics={report.summary} />

            {/* Visual Comparison */}
            <div className="visual-comparison">
                <BeforeAfterSlider
                    originalUrl={originalUrl}
                    watermarkedUrl={watermarkedUrl}
                />
                <SegmentationMask maskBase64={maskData} />
            </div>

            {/* Charts */}
            <AnalysisCharts charts={chartData} />

            {/* Robustness Table */}
            <RobustnessTable results={report.robustness_results} />

            {/* Robustness Graph */}
            {report.robustness_graph && (
                <Card title="Dayanıklılık Grafiği">
                    <img
                        src={`data:image/png;base64,${report.robustness_graph}`}
                        alt="Robustness Chart"
                        className="chart-image"
                    />
                </Card>
            )}

            {/* PSNR Graph */}
            {report.psnr_graph && (
                <Card title="PSNR vs Mesaj Uzunluğu">
                    <img
                        src={`data:image/png;base64,${report.psnr_graph}`}
                        alt="PSNR Chart"
                        className="chart-image"
                    />
                </Card>
            )}
        </div>
    );
};

export default AnalysisResults;
