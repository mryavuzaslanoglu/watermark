import './SegmentationMask.css';

/**
 * Segmentasyon Mask Bileşeni
 * Damga gömme bölgelerini gösteren görselleştirme
 * 
 * @param {Object} props
 * @param {string} props.maskBase64 - Base64 encoded mask görseli
 */
const SegmentationMask = ({ maskBase64 }) => {
    if (!maskBase64) return null;

    return (
        <div className="mask-container">
            <div className="mask-header">
                <h3>Damga Gömme Bölgeleri</h3>
                <span className="info-badge">Canny + Varyans Maskesi</span>
            </div>
            <div className="mask-content">
                <img
                    src={`data:image/png;base64,${maskBase64}`}
                    alt="Segmentation Mask"
                />
            </div>
            <p className="mask-description">
                <strong>Beyaz alanlar:</strong> Damganın gömüldüğü yüksek varyanslı bölgeler
                (kenarlar, detaylı alanlar). Bu bölgelerde yapılan değişiklikler gözle fark edilmez.
            </p>
        </div>
    );
};

export default SegmentationMask;
