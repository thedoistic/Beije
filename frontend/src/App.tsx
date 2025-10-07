import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import VerifyEmail from './pages/VerifyEmail';
import CheckStatus from './pages/CheckStatus';

function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/verify-email/:username/:token" element={<VerifyEmail />} />
          <Route path="/check-status" element={<CheckStatus />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

