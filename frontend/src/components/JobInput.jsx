import './JobInput.css';

export default function JobInput({ jobSource, setJobSource, jobUrl, setJobUrl, jobText, setJobText }) {
  return (
    <div className="job-input">
      <div className="toggle-row">
        <button
          type="button"
          className={`toggle-btn ${jobSource === 'text' ? 'active' : ''}`}
          onClick={() => setJobSource('text')}
        >
          Paste Job Description
        </button>
        <button
          type="button"
          className={`toggle-btn ${jobSource === 'url' ? 'active' : ''}`}
          onClick={() => setJobSource('url')}
        >
          Job URL
        </button>
      </div>

      {jobSource === 'url' ? (
        <input
          type="url"
          placeholder="https://www.linkedin.com/jobs/view/..."
          value={jobUrl}
          onChange={e => setJobUrl(e.target.value)}
          className="input-field url-field"
          required
        />
      ) : (
        <textarea
          placeholder="Paste the full job description here..."
          value={jobText}
          onChange={e => setJobText(e.target.value)}
          className="textarea-field"
          rows={8}
          required
        />
      )}
    </div>
  );
}
