// Layout & UI Components
import { PageLayout, Alert, LoadingOverlay, Card } from '../components';

// Feature Components
import { ImageUploader, AnalysisResults } from '../components/features/dashboard';

// Hooks
import { useWatermarking } from '../hooks';

// Styles
import './Dashboard.css';

/**
 * Dashboard Sayfası
 * Belge damgalama ve analiz ana ekranı
 * 
 * State yönetimi useWatermarking hook'una taşındı
 * UI logic AnalysisResults component'ine taşındı
 */
const Dashboard = () => {
    const {
        isProcessing,
        report,
        originalUrl,
        watermarkedUrl,
        error,
        processImage,
        downloadWatermarked,
        clearError
    } = useWatermarking();

    return (
        <PageLayout subtitle="Frekans Tabanlı Belge Güvenlik Sistemi">
            {/* Upload Section */}
            <section className="upload-section">
                <Card
                    title="Belge Damgalama"
                    subtitle="Belgenizi yükleyin ve gizli mesajınızı girin"
                >
                    <ImageUploader onUploadComplete={processImage} />
                </Card>
            </section>

            {/* Error Alert */}
            {error && (
                <Alert
                    type="error"
                    message={error}
                    dismissible
                    onDismiss={clearError}
                />
            )}

            {/* Loading Overlay */}
            <LoadingOverlay
                show={isProcessing}
                title="Analiz Yapılıyor..."
                description="Damgalama, saldırı testleri ve grafikler oluşturuluyor"
            />

            {/* Results Section */}
            <AnalysisResults
                report={report}
                originalUrl={originalUrl}
                watermarkedUrl={watermarkedUrl}
                onDownload={downloadWatermarked}
            />
        </PageLayout>
    );
};

export default Dashboard;
