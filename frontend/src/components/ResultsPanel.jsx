import { useState } from 'react';
import './ResultsPanel.css';

export default function ResultsPanel({ results, onReset }) {
  const [activeTab, setActiveTab] = useState('analysis');
  const { analysis, tailoredResume, coverLetter, interviewPrep } = results;

  const score = analysis?.matchScore ?? 0;
  const scoreColor = score >= 75 ? '#16a34a' : score >= 50 ? '#ca8a04' : '#dc2626';

  return (
    <div className="results-panel">
      <div className="results-header">
        <div className="score-circle" style={{ borderColor: scoreColor, color: scoreColor }}>
          <span className="score-number">{score}</span>
          <span className="score-label">/ 100</span>
        </div>
        <div className="score-info">
          <h2>Application Analysis Complete</h2>
          <p className="summary">{analysis?.summary}</p>
          <p className="recommendation"><strong>Recommendation:</strong> {analysis?.recommendation}</p>
        </div>
        <button onClick={onReset} className="reset-btn">Start Over</button>
      </div>

      <div className="tabs">
        {[
          { id: 'analysis', label: 'Analysis' },
          { id: 'resume', label: 'Tailored Resume' },
          { id: 'cover', label: 'Cover Letter' },
          { id: 'interview', label: 'Interview Prep' },
        ].map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'analysis' && (
          <div className="analysis-grid">
            <KeywordsSection keywords={analysis?.keywords} />
            <ListSection title="Strengths" items={analysis?.strengths} type="strength" />
            <ListSection title="Gaps to Address" items={analysis?.gaps} type="gap" />
          </div>
        )}

        {activeTab === 'resume' && (
          <TextOutput text={tailoredResume} label="Tailored Resume" />
        )}

        {activeTab === 'cover' && (
          <TextOutput text={coverLetter} label="Cover Letter" />
        )}

        {activeTab === 'interview' && (
          <InterviewSection interviewPrep={interviewPrep} />
        )}
      </div>
    </div>
  );
}

function KeywordsSection({ keywords }) {
  return (
    <div className="keywords-section">
      <div className="keyword-group">
        <h3 className="kw-title found">Keywords Found</h3>
        <div className="keyword-list">
          {keywords?.found?.map(kw => <span key={kw} className="keyword found">{kw}</span>)}
        </div>
      </div>
      <div className="keyword-group">
        <h3 className="kw-title missing">Missing Keywords</h3>
        <div className="keyword-list">
          {keywords?.missing?.map(kw => <span key={kw} className="keyword missing">{kw}</span>)}
        </div>
      </div>
    </div>
  );
}

function ListSection({ title, items, type }) {
  return (
    <div className="list-section">
      <h3>{title}</h3>
      <ul>
        {items?.map((item, i) => (
          <li key={i} className={type}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function TextOutput({ text, label }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="text-output">
      <div className="text-output-header">
        <span>{label}</span>
        <button onClick={handleCopy} className="copy-btn">
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="text-content">{text}</pre>
    </div>
  );
}

function InterviewSection({ interviewPrep }) {
  return (
    <div className="interview-section">
      {interviewPrep?.keyTalkingPoints?.length > 0 && (
        <div className="interview-group">
          <h3>Key Talking Points</h3>
          <ul>
            {interviewPrep.keyTalkingPoints.map((pt, i) => <li key={i}>{pt}</li>)}
          </ul>
        </div>
      )}

      {interviewPrep?.likelyQuestions?.length > 0 && (
        <div className="interview-group">
          <h3>Likely Interview Questions</h3>
          {interviewPrep.likelyQuestions.map((q, i) => (
            <details key={i} className="question-item">
              <summary>{q.question}</summary>
              <p>{q.suggestedAnswer}</p>
            </details>
          ))}
        </div>
      )}

      {interviewPrep?.questionsToAsk?.length > 0 && (
        <div className="interview-group">
          <h3>Questions to Ask the Interviewer</h3>
          <ul>
            {interviewPrep.questionsToAsk.map((q, i) => <li key={i}>{q}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
