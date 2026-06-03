import { useState } from 'react';
import { createPatient } from '../services/api';

export default function PatientForm({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await createPatient({ name, patientId, dateOfBirth: dob });
    setLoading(false);
    onCreated();
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 mb-6">
      <h3 className="text-lg font-semibold text-white mb-4">New Patient</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { placeholder: 'Full Name', value: name, onChange: setName, type: 'text' },
          { placeholder: 'Patient ID (e.g., P001)', value: patientId, onChange: setPatientId, type: 'text' },
          { placeholder: 'Date of Birth', value: dob, onChange: setDob, type: 'date' },
        ].map((field) => (
          <input
            key={field.placeholder}
            required={field.type !== 'date'}
            type={field.type}
            placeholder={field.placeholder}
            value={field.value}
            onChange={(e) => field.onChange(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 transition"
          />
        ))}
      </div>
      <button
        type="submit"
        disabled={loading}
        className="mt-4 btn-accent text-white px-6 py-2.5 rounded-xl font-medium disabled:opacity-50 cursor-pointer"
      >
        {loading ? 'Creating...' : 'Create Patient'}
      </button>
    </form>
  );
}
