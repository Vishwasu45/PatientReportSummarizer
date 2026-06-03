import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPatient, getReports } from '../services/api';
import type { Patient, ReportInfo } from '../services/api';
import ReportUpload from '../components/ReportUpload';
import ReportThumbnail from '../components/ReportThumbnail';
import ChatBot from '../components/ChatBot';

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const patientId = Number(id);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [reports, setReports] = useState<ReportInfo[]>([]);
  const [showChat, setShowChat] = useState(false);

  const loadReports = () => getReports(patientId).then((data) => setReports(Array.isArray(data) ? data : [])).catch(() => setReports([]));

  useEffect(() => {
    getPatient(patientId).then(setPatient);
    loadReports();
  }, [patientId]);

  if (!patient) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  const summarizedCount = reports.filter((r) => r.summary).length;

  return (
    <div className="animate-slide-up">
      <Link to="/" className="text-primary-400 hover:text-primary-300 text-sm no-underline flex items-center gap-1 mb-6 transition">
        <span>←</span> Back to Patients
      </Link>

      {/* Patient header card */}
      <div className="glass-card rounded-2xl p-6 mb-8 flex items-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-2xl shrink-0 shadow-lg animate-pulse-glow">
          {patient.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-white">{patient.name}</h1>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-white/40 text-sm">ID: {patient.patientId}</span>
            {patient.dateOfBirth && <span className="text-white/40 text-sm">DOB: {patient.dateOfBirth}</span>}
          </div>
        </div>
        <div className="flex gap-3">
          <div className="glass rounded-xl px-4 py-2 text-center">
            <p className="text-white font-bold text-xl">{reports.length}</p>
            <p className="text-white/40 text-[10px] uppercase tracking-widest">Reports</p>
          </div>
          <div className="glass rounded-xl px-4 py-2 text-center">
            <p className="text-accent-400 font-bold text-xl">{summarizedCount}</p>
            <p className="text-white/40 text-[10px] uppercase tracking-widest">Summarized</p>
          </div>
        </div>
      </div>

      {/* Upload area */}
      <ReportUpload patientId={patientId} onUploaded={loadReports} />

      {/* Reports grid */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-white/90 mb-5 flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-primary-500 to-accent-500 rounded-full"></span>
          Reports
        </h2>
        {reports.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <div className="text-5xl mb-3 animate-float">📄</div>
            <p className="text-white/50">No reports uploaded yet.</p>
            <p className="text-white/25 text-sm mt-1">Drag & drop files above to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {reports.map((r, i) => (
              <div key={r.id} className="animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                <ReportThumbnail report={r} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chat FAB */}
      <div className="fixed bottom-8 right-8 z-50">
        <button
          onClick={() => setShowChat(!showChat)}
          className={`w-16 h-16 rounded-2xl shadow-2xl text-2xl cursor-pointer transition-all duration-300 ${
            showChat
              ? 'bg-white/10 border border-white/20 text-white rotate-0'
              : 'btn-primary text-white animate-pulse-glow'
          }`}
          title="Chat about this patient"
        >
          {showChat ? '✕' : '💬'}
        </button>
      </div>

      {showChat && <ChatBot patientId={patientId} onClose={() => setShowChat(false)} />}
    </div>
  );
}
