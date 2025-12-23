import Header from '../Header';
import Footer from '../Footer';
import './PageLayout.css';

/**
 * Sayfa Layout Bileşeni
 * Header, içerik ve footer'ı bir arada tutar
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Sayfa içeriği
 * @param {string} props.subtitle - Header alt başlık
 * @param {string} props.className - Ek CSS sınıfı
 */
const PageLayout = ({ children, subtitle, className = '' }) => {
    return (
        <div className={`page-layout ${className}`}>
            <Header subtitle={subtitle} />
            <main className="page-content">
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default PageLayout;
