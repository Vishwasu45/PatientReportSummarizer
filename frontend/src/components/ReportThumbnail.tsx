import { Link } from 'react-router-dom';
import { getThumbnailUrl } from '../services/api';
import type { ReportInfo } from '../services/api';

export default function ReportThumbnail({ report }: { report: ReportInfo }) {
  return (
    <Link
      to={`/reports/${report.id}`}
      className="glass-card rounded-2xl overflow-hidden no-underline block group"
    >
      <div className="h-44 bg-white/5 flex items-center justify-center overflow-hidden relative">
        <img
          src={getThumbnailUrl(report.id)}
          alt={report.fileName}
          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
            (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="text-4xl">📄</div>';
          }}
        />
        {report.summary && (
          <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-accent-500 shadow-lg shadow-accent-500/50"></div>
        )}
      </div>
      <div className="p-4">
        <p className="text-sm font-medium text-white/90 truncate">{report.fileName}</p>
        <p className="text-xs text-white/30 mt-1">
          {new Date(report.createdAt).toLocaleDateString()}
        </p>
        {report.summary && (
          <span className="inline-block mt-2 text-[10px] bg-accent-500/20 text-accent-400 px-2.5 py-0.5 rounded-full font-medium uppercase tracking-wider">
            Summarized
          </span>
        )}
      </div>
    </Link>
  );
}
