import { Link, useLocation } from 'react-router-dom';
import { Shield, BarChart2 } from 'lucide-react';
import { CONFIG } from '../../../config';
import './Header.css';

/**
 * Uygulama Header Bileşeni
 * Tüm sayfalarda ortak kullanılan navigasyon barı
 * 
 * @param {Object} props
 * @param {string} props.subtitle - Logo altındaki alt başlık
 */
const Header = ({ subtitle = CONFIG.APP.DESCRIPTION }) => {
    const location = useLocation();

    const navLinks = [
        {
            path: '/',
            label: 'Dashboard',
            icon: BarChart2
        },
        {
            path: '/verify',
            label: 'Doğrulama',
            icon: Shield
        }
    ];

    return (
        <header className="app-header">
            <Link to="/" className="logo">
                <Shield size={32} className="logo-icon" />
                <div className="logo-text">
                    <h1>{CONFIG.APP.NAME}</h1>
                    <span>{subtitle}</span>
                </div>
            </Link>

            <nav className="nav-links">
                {navLinks.map(({ path, label, icon: Icon }) => (
                    <Link
                        key={path}
                        to={path}
                        className={`nav-link ${location.pathname === path ? 'active' : ''}`}
                    >
                        <Icon size={18} />
                        <span>{label}</span>
                    </Link>
                ))}
            </nav>
        </header>
    );
};

export default Header;
