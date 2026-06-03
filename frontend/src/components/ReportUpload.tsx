import { useState, useRef } from 'react';
import { uploadReport } from '../services/api';

export default function ReportUpload({ patientId, onUploaded }: { patientId: number; onUploaded: () => void }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      await uploadReport(patientId, file);
    }
    setUploading(false);
    onUploaded();
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
      className={`upload-zone rounded-2xl p-10 text-center cursor-pointer transition-all ${dragOver ? 'active' : ''}`}
      onClick={() => fileRef.current?.click()}
    >
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {uploading ? (
        <div className="flex items-center justify-center gap-3">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary-500 border-t-transparent"></div>
          <p className="text-primary-400 font-medium">Uploading & processing...</p>
        </div>
      ) : (
        <div>
          <div className="text-4xl mb-3 animate-float">☁️</div>
          <p className="text-white/70 font-medium">Drop files here or click to upload</p>
          <p className="text-white/30 text-sm mt-1">Supports PDF, JPEG, PNG — any medical report format</p>
        </div>
      )}
    </div>
  );
}
