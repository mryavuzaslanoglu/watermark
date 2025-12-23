import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Dashboard, Verifier } from './pages';
import './App.css';

/**
 * Ana Uygulama Bileşeni
 * Routing yapılandırmasını içerir
 */
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/verify" element={<Verifier />} />
      </Routes>
    </Router>
  );
}

export default App;
