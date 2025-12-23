import './LoadingOverlay.css';

/**
 * Loading Overlay Bileşeni
 * İşlem sürerken ekranı kaplayan yükleme göstergesi
 * 
 * @param {Object} props
 * @param {string} props.title - Başlık
 * @param {string} props.description - Açıklama
 * @param {boolean} props.show - Görünür mü
 */
const LoadingOverlay = ({
    title = 'Yükleniyor...',
    description,
    show = true
}) => {
    if (!show) return null;

    return (
        <div className="loading-overlay">
            <div className="loading-content">
                <div className="loading-spinner">
                    <div className="spinner-ring"></div>
                    <div className="spinner-ring"></div>
                    <div className="spinner-ring"></div>
                </div>
                <h3>{title}</h3>
                {description && <p>{description}</p>}
            </div>
        </div>
    );
};

export default LoadingOverlay;
