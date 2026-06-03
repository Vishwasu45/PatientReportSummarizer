import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getFileUrl, generateSummary } from '../services/api';
import type { ReportInfo } from '../services/api';

export default function ReportViewPage() {
  const { id } = useParams<{ id: string }>();
  const reportId = Number(id);
  const navigate = useNavigate();
  const [report, setReport] = useState<ReportInfo | null>(null);
  const [summarizing, setSummarizing] = useState(false);

  useEffect(() => {
    fetch(`/api/reports/${reportId}/info`).then((r) => r.json()).then(setReport);
  }, [reportId]);

  const handleSummarize = async () => {
    setSummarizing(true);
    const updated = await generateSummary(reportId);
    setReport(updated);
    setSummarizing(false);
  };

  const fileUrl = getFileUrl(reportId);

  return (
    <div className="animate-slide-up">
      <button onClick={() => navigate(-1)} className="text-primary-400 hover:text-primary-300 text-sm cursor-pointer flex items-center gap-1 mb-6 transition bg-transparent border-none">
        <span>←</span> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Preview panel */}
        <div className="glass-card rounded-2xl p-5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
            {report?.fileName || 'Report Preview'}
          </h2>
          <div className="bg-white rounded-xl overflow-hidden shadow-2xl" style={{ height: '600px' }}>
            {report?.contentType?.startsWith('image/') ? (
              <img src={fileUrl} alt="Report" className="w-full h-full object-contain bg-gray-50" />
            ) : (
              <iframe src={fileUrl} className="w-full h-full border-0" title="Report Preview" />
            )}
          </div>
        </div>

        {/* Summary panel */}
        <div className="space-y-5">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <span className="w-1 h-5 bg-accent-500 rounded-full"></span>
                AI Summary
              </h2>
              <button
                onClick={handleSummarize}
                disabled={summarizing}
                className="btn-purple text-white px-5 py-2.5 rounded-xl font-medium disabled:opacity-50 cursor-pointer text-sm"
              >
                {summarizing ? '⏳ Generating...' : report?.summary ? '🔄 Regenerate' : '✨ Generate Summary'}
              </button>
            </div>
            {summarizing ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="relative">
                  <div className="animate-spin rounded-full h-14 w-14 border-2 border-primary-500/30 border-t-primary-500"></div>
                  <div className="absolute inset-0 flex items-center justify-center text-xl">🧠</div>
                </div>
                <p className="text-white/40 text-sm">Analyzing with Llama 3.1...</p>
              </div>
            ) : report?.summary ? (
              <div className="text-white/80 whitespace-pre-wrap text-sm leading-relaxed bg-white/5 rounded-xl p-4 max-h-[400px] overflow-y-auto scrollbar-thin">
                {report.summary}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="text-5xl animate-float">✨</div>
                <p className="text-white/30 text-sm text-center">
                  Click "Generate Summary" to analyze<br />this report with AI.
                </p>
              </div>
            )}
          </div>

          {report?.extractedText && (
            <details className="glass-card rounded-2xl p-5 group">
              <summary className="text-sm font-medium text-white/60 cursor-pointer flex items-center gap-2">
                <span className="transition-transform group-open:rotate-90">▶</span>
                Extracted Text
              </summary>
              <pre className="mt-4 text-xs text-white/40 whitespace-pre-wrap max-h-64 overflow-y-auto bg-white/5 rounded-xl p-4 scrollbar-thin">
                {report.extractedText}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
