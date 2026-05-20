import type { Summary } from '../types';

interface AISummaryCardProps {
  summary: Summary | null;
  isGenerating: boolean;
  onGenerate: () => void;
  formatDate: (isoString: string) => string;
}

export function AISummaryCard({ summary, isGenerating, onGenerate, formatDate }: AISummaryCardProps) {
  return (
    <div className="ai-summary-card">
      {isGenerating ? (
        <div className="generating-overlay">
          <div className="pulse-spinner">
            <div className="pulse-circle"></div>
            <div className="pulse-core"></div>
          </div>
          <p className="generating-text">✨ Synthesizing customer reviews with AI...</p>
        </div>
      ) : summary ? (
        <div>
          <div className="summary-header">
            <h3 className="summary-title">✨ AI Review Summary</h3>
            <span className="summary-badge">Analyzed Real-Time</span>
          </div>
          <div
            className="summary-content"
            dangerouslySetInnerHTML={{ __html: summary.content }}
          />
          <div className="summary-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <span className="summary-meta">Generated: {formatDate(summary.generatedAt)} • Valid for 24h</span>
            <button className="btn btn-secondary" onClick={onGenerate}>
              🔄 Recalculate Summary
            </button>
          </div>
        </div>
      ) : (
        <div className="summary-empty">
          <h3 className="summary-title">✨ AI Review Summary</h3>
          <p className="summary-empty-desc">
            No reviews summary has been calculated for this product yet. Click generate to analyze customer sentiments!
          </p>
          <button className="btn btn-primary" onClick={onGenerate}>
            🚀 Generate AI Summary
          </button>
        </div>
      )}
    </div>
  );
}
export default AISummaryCard;
