import { CONFIG } from '../../../config';
import './Footer.css';

/**
 * Uygulama Footer Bileşeni
 * Tüm sayfalarda ortak kullanılan footer
 */
const Footer = () => {
    return (
        <footer className="app-footer">
            <p>
                {CONFIG.APP.NAME} © {CONFIG.APP.YEAR} - {CONFIG.APP.DESCRIPTION}
            </p>
        </footer>
    );
};

export default Footer;
