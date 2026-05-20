import type { Summary } from '../types';

interface AISummaryCardProps {
  summary: Summary | null;
  isGenerating: boolean;
  generationProgress?: string;
  onGenerate: () => void;
  formatDate: (isoString: string) => string;
}

function parseMarkdownToHtml(markdown: string): string {
  // Convert headers
  let html = markdown;
  
  // Headers (Order matters: start with h3 then h4)
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
  
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Split lines to handle lists and paragraphs
  const lines = html.split('\n');
  let inList = false;
  const processedLines = lines.map(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) {
      let result = '';
      if (!inList) {
        result += '<ul>';
        inList = true;
      }
      result += `<li>${trimmed.substring(2)}</li>`;
      return result;
    } else {
      let result = '';
      if (inList) {
        result += '</ul>';
        inList = false;
      }
      if (trimmed === '') {
        return '';
      }
      // If it's not a header and not a list wrapper, wrap in a paragraph
      if (!trimmed.startsWith('<h') && !trimmed.startsWith('<ul') && !trimmed.startsWith('</ul')) {
        return `<p>${trimmed}</p>`;
      }
      return trimmed;
    }
  });
  
  if (inList) {
    processedLines.push('</ul>');
  }
  
  return processedLines.filter(line => line !== '').join('\n');
}

export function AISummaryCard({ 
  summary, 
  isGenerating, 
  generationProgress, 
  onGenerate, 
  formatDate 
}: AISummaryCardProps) {
  return (
    <div className="ai-summary-card">
      {isGenerating ? (
        <div className="generating-overlay">
          <div className="pulse-spinner">
            <div className="pulse-circle"></div>
            <div className="pulse-core"></div>
          </div>
          <p className="generating-text">
            {generationProgress || '✨ Synthesizing customer reviews with AI...'}
          </p>
        </div>
      ) : summary ? (
        <div>
          <div className="summary-header">
            <h3 className="summary-title">✨ AI Review Summary</h3>
            <span className="summary-badge">Analyzed Real-Time</span>
          </div>
          <div
            className="summary-content"
            dangerouslySetInnerHTML={{ __html: parseMarkdownToHtml(summary.content) }}
          />
          <div className="summary-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <span className="summary-meta">Generated: {formatDate(summary.generatedAt)}</span>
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
