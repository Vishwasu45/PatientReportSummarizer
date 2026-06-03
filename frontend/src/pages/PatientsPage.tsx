import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPatients } from '../services/api';
import type { Patient } from '../services/api';
import PatientForm from '../components/PatientForm';

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showForm, setShowForm] = useState(false);

  const load = () => getPatients().then(setPatients).catch(() => setPatients([]));
  useEffect(() => { load(); }, []);

  return (
    <div className="animate-slide-up">
      {/* Hero section */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-extrabold gradient-text mb-3 tracking-tight">
          Patient Dashboard
        </h1>
        <p className="text-white/50 text-lg max-w-xl mx-auto">
          Upload medical reports, generate AI-powered summaries, and query patient data with our intelligent assistant.
        </p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Patients', value: patients.length, icon: '👥' },
          { label: 'AI Model', value: 'Llama 3.1', icon: '🧠' },
          { label: 'Status', value: 'Active', icon: '🟢' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card rounded-2xl p-4 text-center">
            <span className="text-2xl">{stat.icon}</span>
            <p className="text-white font-bold text-xl mt-1">{stat.value}</p>
            <p className="text-white/40 text-xs uppercase tracking-widest">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Action bar */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white/90">Patients</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`${showForm ? 'bg-white/10 text-white border border-white/20' : 'btn-primary text-white'} px-5 py-2.5 rounded-xl font-medium cursor-pointer transition-all`}
        >
          {showForm ? 'Cancel' : '+ Add Patient'}
        </button>
      </div>

      {showForm && (
        <div className="animate-slide-up">
          <PatientForm onCreated={() => { load(); setShowForm(false); }} />
        </div>
      )}

      {patients.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <div className="text-6xl mb-4 animate-float">🏥</div>
          <p className="text-white/60 text-lg">No patients yet.</p>
          <p className="text-white/30 text-sm mt-1">Click "Add Patient" to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {patients.map((p, i) => (
            <Link
              key={p.id}
              to={`/patients/${p.id}`}
              className="glass-card rounded-2xl p-6 no-underline block"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-white font-semibold text-lg">{p.name}</h3>
                  <p className="text-white/40 text-sm mt-0.5">ID: {p.patientId}</p>
                  {p.dateOfBirth && (
                    <p className="text-white/30 text-xs mt-1">DOB: {p.dateOfBirth}</p>
                  )}
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-primary-400 text-xs font-medium">
                <span>View Reports</span>
                <span className="text-base">→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
