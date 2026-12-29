// import { useState } from "react";
// import "./AssessModal.css";
// import API from '../../api';
// import axios from "axios";

// const DIFFICULTIES = ["Easy", "Medium", "Hard"];
// const TIMER_OPTIONS = [5, 10, 20];
// const QUESTION_OPTIONS = [5, 10, 20];

// const AssessModal = ({ onClose, onStart }) => {
//   const [form, setForm] = useState({
//     title: "",
//     tags: "",
//     difficulty: "Medium",
//     timerEnabled: false,
//     timerMinutes: 10,
//     proctored: false,
//     numQuestions: 10,
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

//   const handleGenerate = async () => {
//   if (!form.title.trim()) {
//     setError("Please enter an assessment title.");
//     return;
//   }

//   setError("");
//   setLoading(true);

//   try {
//     // 1️⃣ Create assessment in backend
//     const createRes = await API.post("/assessments/create", form);

//     if (!createRes.data.success) {
//       throw new Error("Failed to create assessment");
//     }

//     const assessmentId = createRes.data.assessment._id;

//     // 2️⃣ Generate questions (Gemini)
//     // const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
//     // const prompt = buildPrompt(form);

//     // const res = await axios.post(
//     //   `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
//     //   {
//     //     contents: [{ parts: [{ text: prompt }] }],
//     //   },
//     //   {
//     //     headers: { "Content-Type": "application/json" },
//     //   }
//     // );

//     // const text =
//     //   res.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

//     // const jsonMatch = text.match(/\[[\s\S]*\]/);
//     // if (!jsonMatch) throw new Error("Invalid AI response");

//     // 2️⃣ Generate questions from backend
//       const { data } = await API.post(
//         "/assessments/generate",
//         form
//       );

//       // data = { success, assessmentId, questions }

//       // const questions = data.questions;

//     // const questions = JSON.parse(jsonMatch[0]);

//     // 3️⃣ Pass assessmentId forward
//     onStart({
//       questions: data.questions,
//       assessmentId: data.assessmentId,
//       config: form,
//     });

//   } catch (err) {
//     setError(err.response?.data?.message || err.message);
//   } finally {
//     setLoading(false);
//   }
// };

//   // const handleGenerate = async () => {
//   //   if (!form.title.trim()) { setError("Please enter an assessment title."); return; }
//   //   setError("");
//   //   setLoading(true); 

//   //   const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
//   //   const prompt = buildPrompt(form);

//   //   try {
//   //     console.log("API CALLED");
//   //     const res = await fetch(
//   //       `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        
//   //       {
//   //         method: "POST",
//   //         headers: { "Content-Type": "application/json" },
//   //         body: JSON.stringify({
//   //           contents: [{ parts: [{ text: prompt }] }],
//   //         }),
//   //       }
        
//   //     );
      
      
//   //     if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
//   //     const data = await res.json();
//   //     const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

//   //     // Extract JSON array from response
//   //     const jsonMatch = text.match(/\[[\s\S]*\]/);
//   //     if (!jsonMatch) throw new Error("Could not parse questions from AI response.");
//   //     const questions = JSON.parse(jsonMatch[0]);

//   //     // Save to history
//   //     // const history = JSON.parse(localStorage.getItem("assessHistory") || "[]");
//   //     // history.unshift({
//   //     //   id: Date.now(),
//   //     //   title: form.title,
//   //     //   tags: form.tags,
//   //     //   difficulty: form.difficulty,
//   //     //   numQuestions: form.numQuestions,
//   //     //   date: new Date().toISOString(),
//   //     //   status: "in-progress",
//   //     //   score: null,
//   //     //   passed: null,
//   //     // });
//   //     // localStorage.setItem("assessHistory", JSON.stringify(history));

//   //     onStart({ questions, config: form });
//   //   } catch (err) {
//   //     setError(err.message || "Failed to generate assessment. Check your API key.");
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };

//   return (
//     <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
//       <div className="modal-box">
//         <div className="modal-header">
//           <h2>Configure Assessment</h2>
//           <button className="modal-close" onClick={onClose}>✕</button>
//         </div>

//         <div className="modal-body">
//           {/* TITLE */}
//           <div className="form-group">
//             <label>Assessment Title *</label>
//             <input
//               type="text"
//               placeholder="e.g. JavaScript Fundamentals"
//               value={form.title}
//               onChange={(e) => set("title", e.target.value)}
//               className="form-input"
//             />
//           </div>

//           {/* TAGS */}
//           <div className="form-group">
//             <label>Tags / Topics</label>
//             <input
//               type="text"
//               placeholder="e.g. arrays, loops, functions"
//               value={form.tags}
//               onChange={(e) => set("tags", e.target.value)}
//               className="form-input"
//             />
//           </div>

//           {/* DIFFICULTY */}
//           <div className="form-group">
//             <label>Difficulty Level</label>
//             <div className="pill-group">
//               {DIFFICULTIES.map((d) => (
//                 <button
//                   key={d}
//                   className={`pill ${form.difficulty === d ? "active" : ""} diff-${d.toLowerCase()}`}
//                   onClick={() => set("difficulty", d)}
//                 >
//                   {d}
//                 </button>
//               ))}
//             </div>
//           </div>

//           {/* TIMER */}
//           <div className="form-group">
//             <label>
//               <span>Set Timer?</span>
//               <div className="toggle-wrap">
//                 <span className="toggle-label">{form.timerEnabled ? "Yes" : "No"}</span>
//                 <button
//                   className={`toggle ${form.timerEnabled ? "on" : ""}`}
//                   onClick={() => set("timerEnabled", !form.timerEnabled)}
//                 >
//                   <span className="toggle-knob"></span>
//                 </button>
//               </div>
//             </label>
//             {form.timerEnabled && (
//               <div className="pill-group mt-sm">
//                 {TIMER_OPTIONS.map((t) => (
//                   <button
//                     key={t}
//                     className={`pill ${form.timerMinutes === t ? "active" : ""}`}
//                     onClick={() => set("timerMinutes", t)}
//                   >
//                     {t} min
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* PROCTORED */}
//           <div className="form-group">
//             <label>
//               <span>Proctored?</span>
//               <div className="toggle-wrap">
//                 <span className="toggle-label">{form.proctored ? "Yes" : "No"}</span>
//                 <button
//                   className={`toggle ${form.proctored ? "on" : ""}`}
//                   onClick={() => set("proctored", !form.proctored)}
//                 >
//                   <span className="toggle-knob"></span>
//                 </button>
//               </div>
//             </label>
//           </div>

//           {/* NUM QUESTIONS */}
//           <div className="form-group">
//             <label>Number of Questions</label>
//             <div className="pill-group">
//               {QUESTION_OPTIONS.map((n) => (
//                 <button
//                   key={n}
//                   className={`pill ${form.numQuestions === n ? "active" : ""}`}
//                   onClick={() => set("numQuestions", n)}
//                 >
//                   {n} Ques
//                 </button>
//               ))}
//             </div>
//           </div>

//           {error && <p className="form-error">⚠️ {error}</p>}
//         </div>

//         <div className="modal-footer">
//           <button className="btn-cancel" onClick={onClose}>Cancel</button>
//           <button
//             className="btn-generate"
//             onClick={handleGenerate}
//             disabled={loading}
//           >
//             {loading ? (
//               <>
//                 <span className="spinner"></span> Generating...
//               </>
//             ) : (
//               " Generate Assessment"
//             )}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// function buildPrompt(form) {
//   return `Generate a multiple-choice quiz with exactly ${form.numQuestions} questions.
// Topic: "${form.title}" ${form.tags ? `(Tags: ${form.tags})` : ""}
// Difficulty: ${form.difficulty}

// Return ONLY a valid JSON array (no markdown, no explanation) in this exact format:
// [
//   {
//     "question": "Question text here?",
//     "options": ["Option A", "Option B", "Option C", "Option D"],
//     "answer": 0
//   }
// ]
// Where "answer" is the 0-based index of the correct option.
// Generate exactly ${form.numQuestions} questions.`;
// }

// export default AssessModal;


import { useState } from "react";
import "./AssessModal.css";
import API from "../../api";

const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const TIMER_OPTIONS = [5, 10, 20];
const QUESTION_OPTIONS = [5, 10, 20];

const AssessModal = ({ onClose, onStart }) => {
  const [form, setForm] = useState({
    title: "",
    tags: "",
    difficulty: "Medium",
    timerEnabled: false,
    timerMinutes: 10,
    proctored: false,
    numQuestions: 10,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleGenerate = async () => {
    if (!form.title.trim()) {
      setError("Please enter an assessment title.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      // Single call — Groq generates questions, no DB write yet
      const { data } = await API.post("/assessments/generate", form);

      onStart({
        questions: data.questions,
        config: form,           // no assessmentId needed anymore
      });

    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to generate. Try again.");
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>Configure Assessment</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* TITLE */}
          <div className="form-group">
            <label>Assessment Title *</label>
            <input
              type="text"
              placeholder="e.g. JavaScript Fundamentals"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className="form-input"
            />
          </div>

          {/* TAGS */}
          <div className="form-group">
            <label>Tags / Topics</label>
            <input
              type="text"
              placeholder="e.g. arrays, loops, functions"
              value={form.tags}
              onChange={(e) => set("tags", e.target.value)}
              className="form-input"
            />
          </div>

          {/* DIFFICULTY */}
          <div className="form-group">
            <label>Difficulty Level</label>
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

          {/* TIMER */}
          <div className="form-group">
            <label>
              <span>Set Timer?</span>
              <div className="toggle-wrap">
                <span className="toggle-label">{form.timerEnabled ? "Yes" : "No"}</span>
                <button
                  className={`toggle ${form.timerEnabled ? "on" : ""}`}
                  onClick={() => set("timerEnabled", !form.timerEnabled)}
                >
                  <span className="toggle-knob"></span>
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
          <div className="form-group">
            <label>
              <span>Proctored?</span>
              <div className="toggle-wrap">
                <span className="toggle-label">{form.proctored ? "Yes" : "No"}</span>
                <button
                  className={`toggle ${form.proctored ? "on" : ""}`}
                  onClick={() => set("proctored", !form.proctored)}
                >
                  <span className="toggle-knob"></span>
                </button>
              </div>
            </label>
          </div>

          {/* NUM QUESTIONS */}
          <div className="form-group">
            <label>Number of Questions</label>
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

          {error && <p className="form-error">⚠️ {error}</p>}
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="btn-generate"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner"></span> Generating...</>
            ) : (
              "Generate Assessment"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssessModal;