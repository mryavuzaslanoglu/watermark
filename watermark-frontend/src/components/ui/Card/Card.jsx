import './Card.css';

/**
 * Card Bileşeni
 * İçerik kartı container'ı
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Kart içeriği
 * @param {string} props.title - Kart başlığı
 * @param {string} props.subtitle - Kart alt başlığı
 * @param {React.ReactNode} props.headerAction - Başlık yanındaki aksiyon elementi
 * @param {string} props.className - Ek CSS sınıfı
 */
const Card = ({
    children,
    title,
    subtitle,
    headerAction,
    className = ''
}) => {
    return (
        <div className={`card ${className}`}>
            {(title || headerAction) && (
                <div className="card-header">
                    <div className="card-titles">
                        {title && <h3 className="card-title">{title}</h3>}
                        {subtitle && <p className="card-subtitle">{subtitle}</p>}
                    </div>
                    {headerAction && (
                        <div className="card-header-action">
                            {headerAction}
                        </div>
                    )}
                </div>
            )}
            <div className="card-body">
                {children}
            </div>
        </div>
    );
};

export default Card;
