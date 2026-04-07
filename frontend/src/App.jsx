import { useState } from 'react';
import JobInput from './components/JobInput';
import ResumeUpload from './components/ResumeUpload';
import ResultsPanel from './components/ResultsPanel';
import './App.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export default function App() {
  const [jobSource, setJobSource] = useState('text');
  const [jobUrl, setJobUrl] = useState('');
  const [jobText, setJobText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);

  const canSubmit = resumeFile && (jobSource === 'url' ? jobUrl.trim() : jobText.trim());

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const formData = new FormData();
      formData.append('resumeFile', resumeFile);
      if (jobSource === 'url') {
        formData.append('jobUrl', jobUrl.trim());
      } else {
        formData.append('jobText', jobText.trim());
      }
      if (jobTitle.trim()) formData.append('jobTitle', jobTitle.trim());
      if (company.trim()) formData.append('company', company.trim());

      const res = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Job Application Agent</h1>
        <p>AI-powered tailoring — match score, custom resume, cover letter &amp; interview prep</p>
      </header>

      <main className="app-main">
        {!results ? (
          <form onSubmit={handleSubmit} className="input-form">
            <div className="form-section">
              <h2>1. Job Details</h2>
              <div className="row">
                <input
                  type="text"
                  placeholder="Job Title (optional)"
                  value={jobTitle}
                  onChange={e => setJobTitle(e.target.value)}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Company (optional)"
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  className="input-field"
                />
              </div>
              <JobInput
                jobSource={jobSource}
                setJobSource={setJobSource}
                jobUrl={jobUrl}
                setJobUrl={setJobUrl}
                jobText={jobText}
                setJobText={setJobText}
              />
            </div>

            <div className="form-section">
              <h2>2. Your Resume</h2>
              <ResumeUpload resumeFile={resumeFile} setResumeFile={setResumeFile} />
            </div>

            {error && <div className="error-box">{error}</div>}

            <button type="submit" disabled={!canSubmit || loading} className="submit-btn">
              {loading ? (
                <><span className="spinner" /> Analyzing your application...</>
              ) : (
                'Analyze My Application'
              )}
            </button>
          </form>
        ) : (
          <ResultsPanel results={results} onReset={() => setResults(null)} />
        )}
      </main>
    </div>
  );
}
