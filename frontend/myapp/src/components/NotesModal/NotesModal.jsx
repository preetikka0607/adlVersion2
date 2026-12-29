import { useState, useRef } from "react";
import API from "../../api";
import "./NotesModal.css";
import { FaFileUpload, FaFilePdf, FaFileAlt, FaTimes } from "react-icons/fa";

const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const QUESTION_OPTIONS = [5, 10, 20];
const TIMER_OPTIONS = [5, 10, 20];

const NotesModal = ({ onClose, onStart }) => {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [form, setForm] = useState({
    difficulty: "Medium",
    numQuestions: 10,
    timerEnabled: false,
    timerMinutes: 10,
    proctored: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleFileChange = (e) => {
    const chosen = e.target.files[0];
    if (chosen) validateAndSet(chosen);
  };

  const validateAndSet = (chosen) => {
    const allowed = ["application/pdf", "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(chosen.type) &&
        !chosen.name.match(/\.(pdf|txt|doc|docx)$/i)) {
      setError("Only PDF, TXT, DOC, or DOCX files are supported.");
      return;
    }
    if (chosen.size > 5 * 1024 * 1024) {
      setError("File size must be under 5 MB.");
      return;
    }
    setError("");
    setFile(chosen);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) validateAndSet(dropped);
  };

  const handleGenerate = async () => {
    if (!file) { setError("Please upload a document first."); return; }
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("document", file);
      formData.append("difficulty", form.difficulty);
      formData.append("numQuestions", form.numQuestions);
      formData.append("timerEnabled", form.timerEnabled);
      formData.append("timerMinutes", form.timerMinutes);
      formData.append("proctored", form.proctored);

      const { data } = await API.post("/assessments/generate-from-notes", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      onStart({
        questions: data.questions,
        assessmentId: data.assessmentId,
        config: {
          title: file.name.replace(/\.[^.]+$/, ""),
          ...form,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate quiz. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const fileIcon = file?.type === "application/pdf"
    ? <FaFilePdf className="file-icon pdf" />
    : <FaFileAlt className="file-icon txt" />;

  return (
    <div className="notes-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="notes-modal-box">

        {/* HEADER */}
        <div className="notes-modal-header">
          <h2><FaFileUpload className="header-icon" /> Generate from Notes</h2>
          <button className="notes-modal-close" onClick={onClose}><FaTimes /></button>
        </div>

        <div className="notes-modal-body">

          {/* DROP ZONE */}
          <div
            className={`drop-zone ${dragOver ? "drag-over" : ""} ${file ? "has-file" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !file && fileInputRef.current.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden-input"
              accept=".pdf,.txt,.doc,.docx"
              onChange={handleFileChange}
            />

            {file ? (
              <div className="file-preview">
                {fileIcon}
                <div className="file-info">
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
                <button
                  className="remove-file-btn"
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                >
                  <FaTimes />
                </button>
              </div>
            ) : (
              <div className="drop-zone-empty">
                <FaFileUpload className="drop-icon" />
                <p className="drop-text">Drag & drop your document here</p>
                <p className="drop-sub">or <span className="browse-link">browse files</span></p>
                <p className="drop-formats">PDF, TXT, DOC, DOCX · Max 5 MB</p>
              </div>
            )}
          </div>

          {/* DIFFICULTY */}
          <div className="notes-form-group">
            <label className="notes-form-label">Difficulty Level</label>
            <div className="pill-group">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  className={`pill ${form.difficulty === d ? "active" : ""} diff-${d.toLowerCase()}`}
                  onClick={() => set("difficulty", d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* NUMBER OF QUESTIONS */}
          <div className="notes-form-group">
            <label className="notes-form-label">Number of Questions</label>
            <div className="pill-group">
              {QUESTION_OPTIONS.map((n) => (
                <button
                  key={n}
                  className={`pill ${form.numQuestions === n ? "active" : ""}`}
                  onClick={() => set("numQuestions", n)}
                >
                  {n} Ques
                </button>
              ))}
            </div>
          </div>

          {/* TIMER */}
          <div className="notes-form-group">
            <label className="notes-form-label toggle-label">
              <span>Set Timer?</span>
              <div className="toggle-wrap">
                <span className="toggle-text">{form.timerEnabled ? "Yes" : "No"}</span>
                <button
                  className={`toggle-btn ${form.timerEnabled ? "on" : ""}`}
                  onClick={() => set("timerEnabled", !form.timerEnabled)}
                >
                  <span className="toggle-knob" />
                </button>
              </div>
            </label>
            {form.timerEnabled && (
              <div className="pill-group mt-sm">
                {TIMER_OPTIONS.map((t) => (
                  <button
                    key={t}
                    className={`pill ${form.timerMinutes === t ? "active" : ""}`}
                    onClick={() => set("timerMinutes", t)}
                  >
                    {t} min
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* PROCTORED */}
          <div className="notes-form-group">
            <label className="notes-form-label toggle-label">
              <span>Proctored?</span>
              <div className="toggle-wrap">
                <span className="toggle-text">{form.proctored ? "Yes" : "No"}</span>
                <button
                  className={`toggle-btn ${form.proctored ? "on" : ""}`}
                  onClick={() => set("proctored", !form.proctored)}
                >
                  <span className="toggle-knob" />
                </button>
              </div>
            </label>
          </div>

          {error && <p className="notes-error">⚠ {error}</p>}
        </div>

        {/* FOOTER */}
        <div className="notes-modal-footer">
          <button className="btn-cancel-notes" onClick={onClose}>Cancel</button>
          <button
            className="btn-generate-notes"
            onClick={handleGenerate}
            disabled={loading || !file}
          >
            {loading
              ? <><span className="spinner" /> Generating...</>
              : "Generate Assessment"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default NotesModal;