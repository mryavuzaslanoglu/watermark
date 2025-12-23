import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';
import './BeforeAfterSlider.css';

/**
 * Before/After Karşılaştırma Slider'ı
 * Orijinal ve damgalı görseli yan yana karşılaştırır
 * 
 * @param {Object} props
 * @param {string} props.originalUrl - Orijinal görsel URL
 * @param {string} props.watermarkedUrl - Damgalı görsel URL
 */
const BeforeAfterSlider = ({ originalUrl, watermarkedUrl }) => {
    if (!originalUrl || !watermarkedUrl) {
        return (
            <div className="slider-placeholder">
                <p>Görüntüler yükleniyor...</p>
            </div>
        );
    }

    return (
        <div className="slider-container">
            <div className="slider-header">
                <span className="label original">Orijinal</span>
                <span className="label watermarked">Damgalı</span>
            </div>
            <ReactCompareSlider
                itemOne={
                    <ReactCompareSliderImage
                        src={originalUrl}
                        alt="Orijinal Görüntü"
                        style={{
                            objectFit: 'cover',
                            objectPosition: 'center',
                            width: '100%',
                            height: '100%'
                        }}
                    />
                }
                itemTwo={
                    <ReactCompareSliderImage
                        src={watermarkedUrl}
                        alt="Damgalı Görüntü"
                        style={{
                            objectFit: 'cover',
                            objectPosition: 'center',
                            width: '100%',
                            height: '100%'
                        }}
                    />
                }
                position={50}
                className="compare-slider"
            />
            <p className="slider-hint">
                Kaydırarak farkı görün (görsel olarak fark olmamalı!)
            </p>
        </div>
    );
};

export default BeforeAfterSlider;
