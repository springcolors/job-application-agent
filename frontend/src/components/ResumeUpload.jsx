import { useRef } from 'react';
import './ResumeUpload.css';

export default function ResumeUpload({ resumeFile, setResumeFile }) {
  const fileInputRef = useRef();

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type === 'application/pdf') setResumeFile(file);
  }

  function handleChange(e) {
    const file = e.target.files[0];
    if (file) setResumeFile(file);
  }

  return (
    <div
      className={`drop-zone ${resumeFile ? 'has-file' : ''}`}
      onDrop={handleDrop}
      onDragOver={e => e.preventDefault()}
      onClick={() => fileInputRef.current.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        style={{ display: 'none' }}
        onChange={handleChange}
      />
      {resumeFile ? (
        <div className="file-info">
          <span className="file-icon">📄</span>
          <div>
            <div className="file-name">{resumeFile.name}</div>
            <div className="file-size">{(resumeFile.size / 1024).toFixed(0)} KB — click to replace</div>
          </div>
        </div>
      ) : (
        <div className="upload-prompt">
          <span className="upload-icon">⬆</span>
          <div>
            <strong>Drop your resume PDF here</strong>
            <div>or click to browse</div>
          </div>
        </div>
      )}
    </div>
  );
}
