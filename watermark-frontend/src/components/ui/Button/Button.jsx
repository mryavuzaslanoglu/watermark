import { Loader2 } from 'lucide-react';
import './Button.css';

/**
 * Yeniden Kullanılabilir Button Bileşeni
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Button içeriği
 * @param {string} props.variant - Button tipi: 'primary' | 'secondary' | 'danger' | 'ghost'
 * @param {string} props.size - Button boyutu: 'sm' | 'md' | 'lg'
 * @param {boolean} props.isLoading - Yükleniyor durumu
 * @param {boolean} props.disabled - Devre dışı durumu
 * @param {React.ReactNode} props.icon - Soldaki ikon
 * @param {string} props.className - Ek CSS sınıfı
 */
const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    icon: Icon,
    className = '',
    ...props
}) => {
    return (
        <button
            className={`btn btn-${variant} btn-${size} ${className}`}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? (
                <>
                    <Loader2 className="btn-spinner" size={20} />
                    <span>İşleniyor...</span>
                </>
            ) : (
                <>
                    {Icon && <Icon size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} />}
                    {children && <span>{children}</span>}
                </>
            )}
        </button>
    );
};

export default Button;
