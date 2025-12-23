import { AlertCircle, X, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import './Alert.css';

/**
 * Alert Bileşeni
 * Farklı türlerde bildirim mesajları gösterir
 * 
 * @param {Object} props
 * @param {string} props.type - Alert tipi: 'error' | 'success' | 'warning' | 'info'
 * @param {string} props.message - Mesaj içeriği
 * @param {boolean} props.dismissible - Kapatılabilir mi
 * @param {Function} props.onDismiss - Kapatma callback
 */
const Alert = ({
    type = 'info',
    message,
    dismissible = false,
    onDismiss,
    className = ''
}) => {
    if (!message) return null;

    const icons = {
        error: AlertCircle,
        success: CheckCircle,
        warning: AlertTriangle,
        info: Info
    };

    const Icon = icons[type];

    return (
        <div className={`alert alert-${type} ${className}`}>
            <Icon size={20} className="alert-icon" />
            <span className="alert-message">{message}</span>
            {dismissible && onDismiss && (
                <button className="alert-dismiss" onClick={onDismiss}>
                    <X size={18} />
                </button>
            )}
        </div>
    );
};

export default Alert;
