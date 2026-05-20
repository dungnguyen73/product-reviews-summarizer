interface HeaderProps {
  activeProductId: string | null;
  onBack: () => void;
}

export function Header({ activeProductId, onBack }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="brand" style={{ cursor: 'pointer' }} onClick={onBack}>
          <div className="brand-icon">✨</div>
          <div>
            <h1 className="brand-title">Review Summarizer</h1>
            <p className="brand-tagline">AI-Powered Product Feedback Synthesis</p>
          </div>
        </div>
        {activeProductId && (
          <button className="btn btn-secondary" onClick={onBack}>
            ← Back to Products
          </button>
        )}
      </div>
    </header>
  );
}
