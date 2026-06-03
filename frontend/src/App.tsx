import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PatientsPage from './pages/PatientsPage';
import PatientDetailPage from './pages/PatientDetailPage';
import ReportViewPage from './pages/ReportViewPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen relative overflow-hidden">
        {/* Ambient background orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary-600/20 blur-[120px]"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accent-500/15 blur-[100px]"></div>
          <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full bg-purple-500/10 blur-[80px]"></div>
        </div>

        <nav className="relative z-10 glass border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              P
            </div>
            <a href="/" className="text-xl font-bold gradient-text no-underline tracking-tight">
              PatientReport AI
            </a>
          </div>
        </nav>

        <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">
          <Routes>
            <Route path="/" element={<PatientsPage />} />
            <Route path="/patients/:id" element={<PatientDetailPage />} />
            <Route path="/reports/:id" element={<ReportViewPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
