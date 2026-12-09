import { useState } from "react";
import "./App.css";

import {
    extractResume,
    analyzeResume,
    generateQuestions,
    evaluateAnswer
} from "./services/api";

function App() {
    const [activePage, setActivePage] = useState("dashboard");

    // Resume and job information
    const [file, setFile] = useState(null);
    const [resumeText, setResumeText] = useState("");
    const [jobDescription, setJobDescription] = useState("");

    // AI analysis and generated questions
    const [analysis, setAnalysis] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [questionsReady, setQuestionsReady] = useState(false);

    // Mock interview state
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answer, setAnswer] = useState("");
    const [evaluation, setEvaluation] = useState(null);
    const [evaluations, setEvaluations] = useState([]);
    const [interviewStarted, setInterviewStarted] = useState(false);
    const [interviewCompleted, setInterviewCompleted] = useState(false);

    // Loading and messages
    const [loading, setLoading] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const currentQuestion = questions[currentIndex];
    const completedEvaluations = evaluations.filter(Boolean);
    const averageScore = completedEvaluations.length
        ? (
            completedEvaluations.reduce(
                (total, item) => total + item.result.score,
                0
            ) / completedEvaluations.length
        ).toFixed(1)
        : "0.0";

    // Sidebar navigation: scroll directly to the requested section.
    const navigateTo = (page) => {
        setActivePage(page);
        const target = document.getElementById(page);
        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    const handleFileChange = (event) => {
        const selectedFile = event.target.files?.[0];
        if (!selectedFile) return;

        const valid = [".pdf", ".docx"].some((ext) =>
            selectedFile.name.toLowerCase().endsWith(ext)
        );

        if (!valid) {
            setError("Please upload a PDF or DOCX resume.");
            setFile(null);
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError("File size must be below 5 MB.");
            setFile(null);
            return;
        }

        setFile(selectedFile);
        setResumeText("");
        setAnalysis(null);
        setQuestions([]);
        setQuestionsReady(false);
        setEvaluations([]);
        setEvaluation(null);
        setInterviewStarted(false);
        setInterviewCompleted(false);
        setError("");
        setNotice("");
    };

    const handleAnalyze = async () => {
        if (!file) {
            setError("Please upload your resume first.");
            return;
        }
        if (!jobDescription.trim()) {
            setError("Please enter the target job description.");
            return;
        }

        try {
            setLoading("analysis");
            setError("");
            setNotice("");

            const extracted = await extractResume(file);
            const text = extracted.extracted_text;

            if (!text || !text.trim()) {
                throw new Error("Could not extract readable resume text.");
            }

            setResumeText(text);
            const result = await analyzeResume({
                resume_text: text,
                job_description: jobDescription
            });

            setAnalysis(result);
            setNotice("Resume analyzed successfully. You can now generate your interview questions.");
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.detail ||
                err.message ||
                "Resume analysis failed."
            );
        } finally {
            setLoading("");
        }
    };

    const handleGenerateQuestions = async () => {
        if (!analysis || !resumeText) {
            setError("Please analyze your resume first.");
            navigateTo("resume");
            return;
        }

        try {
            setLoading("questions");
            setError("");
            setNotice("");

            const result = await generateQuestions({
                resume_text: resumeText,
                job_description: jobDescription,
                number_of_questions: 10,
                difficulty: "mixed"
            });

            if (!result.questions || result.questions.length === 0) {
                throw new Error("No interview questions were generated.");
            }

            setQuestions(result.questions);
            setQuestionsReady(true);
            setCurrentIndex(0);
            setAnswer("");
            setEvaluation(null);
            setEvaluations([]);
            setInterviewStarted(false);
            setInterviewCompleted(false);
            setNotice("Your personalized questions and answer guidance are ready.");
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.detail ||
                err.message ||
                "Unable to generate questions."
            );
        } finally {
            setLoading("");
        }
    };

    const handleStartMockInterview = () => {
        if (!questions.length) {
            setError("Generate your personalized questions first.");
            navigateTo("ai-interview");
            return;
        }

        setCurrentIndex(0);
        setAnswer("");
        setEvaluation(null);
        setEvaluations([]);
        setInterviewCompleted(false);
        setInterviewStarted(true);
        setError("");
        setNotice("Mock interview started. Answer each question as if you were speaking to an interviewer.");
        navigateTo("mock-interview");
    };

    const handleSubmitAnswer = async () => {
        if (!answer.trim()) {
            setError("Please enter your answer before submitting.");
            return;
        }
        if (!currentQuestion) return;

        try {
            setLoading("evaluation");
            setError("");

            const result = await evaluateAnswer({
                question: currentQuestion.question,
                expected_answer_points: currentQuestion.expected_answer_points || [],
                candidate_answer: answer
            });

            setEvaluation(result);
            setEvaluations((previous) => {
                const updated = [...previous];
                updated[currentIndex] = {
                    question: currentQuestion.question,
                    answer,
                    result
                };
                return updated;
            });
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.detail ||
                "Answer evaluation failed. Please try again."
            );
        } finally {
            setLoading("");
        }
    };

    const handleNextQuestion = () => {
        if (currentIndex + 1 >= questions.length) {
            setInterviewCompleted(true);
            setInterviewStarted(false);
            setNotice("Mock interview completed. Your performance report is ready.");
            setTimeout(() => navigateTo("results"), 0);
            return;
        }

        setCurrentIndex((previous) => previous + 1);
        setAnswer("");
        setEvaluation(null);
        setError("");
    };

    const handleRestart = () => {
        setCurrentIndex(0);
        setAnswer("");
        setEvaluation(null);
        setEvaluations([]);
        setInterviewStarted(false);
        setInterviewCompleted(false);
        setError("");
        setNotice("Your mock interview has been reset. Your generated questions are still available.");
        navigateTo("ai-interview");
    };

    const navItems = [
        { id: "dashboard", label: "◈ Dashboard" },
        { id: "resume", label: "▤ Resume Analysis" },
        { id: "ai-interview", label: "◉ AI Interview" },
        { id: "mock-interview", label: "🎤 Mock Interview" },
        { id: "results", label: "◷ Performance" }
    ];

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">T</div>
                    <h2>TalentPulse AI</h2>
                </div>

                <p className="sidebar-label">WORKSPACE</p>

                {navItems.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className={`nav-item ${activePage === item.id ? "active" : ""}`}
                        onClick={() => navigateTo(item.id)}
                    >
                        {item.label}
                    </button>
                ))}

                <div className="sidebar-bottom">
                    <p>AI Interview Coach</p>
                    <small>Powered by Gemini</small>
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div>
                        <p className="welcome">WELCOME TO YOUR WORKSPACE</p>
                        <h1>AI Interview Preparation</h1>
                    </div>
                    <div className="profile">
                        <div className="profile-avatar">AI</div>
                        <span>Candidate</span>
                    </div>
                </header>

                {error && <div className="alert error">{error}</div>}
                {notice && <div className="alert success">{notice}</div>}

                {/* DASHBOARD */}
                <section id="dashboard" className="welcome-card page-section">
                    <div>
                        <p className="eyebrow">YOUR PERSONAL AI COACH</p>
                        <h2>Prepare smarter. Interview better.</h2>
                        <p>
                            Analyze your resume, study personalized interview
                            questions and practice in a realistic AI mock interview.
                        </p>
                    </div>
                    <div className="welcome-symbol">✦</div>
                </section>

                <section className="stats-grid">
                    <div className="stat-card">
                        <span>Resume Status</span>
                        <h2>{analysis ? "Analyzed" : "Pending"}</h2>
                        <small>Resume analysis</small>
                    </div>
                    <div className="stat-card">
                        <span>Questions</span>
                        <h2>{questions.length}</h2>
                        <small>Personalized questions</small>
                    </div>
                    <div className="stat-card">
                        <span>Answers Evaluated</span>
                        <h2>{completedEvaluations.length}</h2>
                        <small>Mock interview progress</small>
                    </div>
                    <div className="stat-card">
                        <span>Average Score</span>
                        <h2>{averageScore}/10</h2>
                        <small>Answer performance</small>
                    </div>
                </section>

                {/* RESUME ANALYSIS */}
                <section id="resume" className="panel page-section">
                    <div className="panel-heading">
                        <div>
                            <p className="step-label">STEP 01</p>
                            <h2>Resume & Job Details</h2>
                            <p>Upload your resume and enter your target role.</p>
                        </div>
                        <span className="step-icon">01</span>
                    </div>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Upload your resume</label>
                            <div className="upload-box">
                                <div className="upload-icon">↑</div>
                                <h3>{file ? file.name : "Choose your resume"}</h3>
                                <p>PDF or DOCX · Maximum 5 MB</p>
                                <input
                                    type="file"
                                    accept=".pdf,.docx"
                                    onChange={handleFileChange}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Target job description</label>
                            <textarea
                                rows="9"
                                placeholder="Paste the complete job description here..."
                                value={jobDescription}
                                onChange={(event) => setJobDescription(event.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        className="primary-button"
                        onClick={handleAnalyze}
                        disabled={loading !== ""}
                    >
                        {loading === "analysis" ? "Analyzing with Gemini..." : "Analyze My Resume →"}
                    </button>
                </section>

                {analysis && (
                    <section className="panel">
                        <div className="panel-heading">
                            <div>
                                <p className="step-label">AI REPORT</p>
                                <h2>Your Resume Analysis</h2>
                                <p>Gemini's analysis of your profile.</p>
                            </div>
                        </div>

                        <div className="analysis-score">
                            <div className="score-circle">{analysis.alignment_score}%</div>
                            <div>
                                <h3>Job Alignment Score</h3>
                                <p>{analysis.score_explanation}</p>
                                <small>This is a skill-alignment estimate, not a hiring probability.</small>
                            </div>
                        </div>

                        <h3>Resume Summary</h3>
                        <p className="result-text">{analysis.resume_summary}</p>

                        <div className="result-grid">
                            <div>
                                <h3>Matching Skills</h3>
                                {analysis.matching_skills?.map((skill, index) => (
                                    <span className="tag green" key={index}>{skill}</span>
                                ))}
                            </div>
                            <div>
                                <h3>Missing Skills</h3>
                                {analysis.missing_skills?.map((skill, index) => (
                                    <span className="tag orange" key={index}>{skill}</span>
                                ))}
                            </div>
                        </div>

                        <h3>Strengths</h3>
                        <ul className="result-list">
                            {analysis.strengths?.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>

                        <h3>Areas to Improve</h3>
                        <ul className="result-list">
                            {analysis.improvement_areas?.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>

                        <button
                            className="primary-button"
                            onClick={() => {
                                navigateTo("ai-interview");
                                if (!questionsReady) handleGenerateQuestions();
                            }}
                            disabled={loading !== ""}
                        >
                            {loading === "questions" ? "Preparing Questions..." : "Go to AI Interview Questions →"}
                        </button>
                    </section>
                )}

                {/* AI INTERVIEW: STUDY QUESTIONS AND ANSWER GUIDANCE */}
                <section id="ai-interview" className="panel page-section">
                    <div className="panel-heading">
                        <div>
                            <p className="step-label">STEP 02 · PREPARATION MODE</p>
                            <h2>AI Interview – Questions & Answers</h2>
                            <p>Study the questions and suggested answer points at your own pace. This section does not score your answers.</p>
                        </div>
                        <span className="step-icon">Q&A</span>
                    </div>

                    {!questionsReady ? (
                        <div className="empty-state">
                            <h3>Your personalized study questions will appear here</h3>
                            <p>First upload your resume, add a job description and analyze your resume.</p>
                            <button
                                className="primary-button"
                                onClick={handleGenerateQuestions}
                                disabled={loading !== "" || !analysis}
                            >
                                {loading === "questions" ? "Generating Questions..." : "Generate Questions & Answers →"}
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="question-library-header">
                                <h3>{questions.length} Personalized Interview Questions</h3>
                                <button
                                    className="secondary-button"
                                    onClick={handleGenerateQuestions}
                                    disabled={loading !== ""}
                                >
                                    {loading === "questions" ? "Generating..." : "Regenerate Questions"}
                                </button>
                            </div>

                            {questions.map((item, index) => (
                                <article className="study-question-card" key={`${index}-${item.question}`}>
                                    <div className="question-meta">
                                        <span>Question {index + 1}</span>
                                        <span>{item.question_type}</span>
                                        <span>{item.difficulty}</span>
                                    </div>
                                    <h3>{item.question}</h3>
                                    {item.why_asked && (
                                        <p className="why-question">
                                            <strong>Why it is asked:</strong> {item.why_asked}
                                        </p>
                                    )}
                                    <div className="answer-guide">
                                        <h4>Suggested answer – key points to include</h4>
                                        {item.expected_answer_points?.length ? (
                                            <ul>
                                                {item.expected_answer_points.map((point, pointIndex) => (
                                                    <li key={pointIndex}>{point}</li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p>Answer guidance was not provided for this question.</p>
                                        )}
                                    </div>
                                </article>
                            ))}

                            <button
                                className="primary-button"
                                onClick={handleStartMockInterview}
                            >
                                Start Mock Interview →
                            </button>
                        </>
                    )}
                </section>

                {/* MOCK INTERVIEW: INTERACTIVE ANSWERING AND EVALUATION */}
                <section id="mock-interview" className="panel interview-panel page-section">
                    <div className="panel-heading">
                        <div>
                            <p className="step-label">STEP 03 · PRACTICE MODE</p>
                            <h2>Mock Interview</h2>
                            <p>The AI interviewer asks one question at a time. Type your answer to receive feedback.</p>
                        </div>
                        {interviewStarted && <span className="live-badge">● LIVE SESSION</span>}
                    </div>

                    {!interviewStarted || !currentQuestion ? (
                        <div className="empty-state">
                            <h3>Ready to practise?</h3>
                            <p>Generate your study questions first, then start a mock interview. Your answers will be evaluated by Gemini.</p>
                            <button
                                className="primary-button"
                                onClick={handleStartMockInterview}
                                disabled={!questions.length}
                            >
                                Start Mock Interview →
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="progress-header">
                                <span>Question {currentIndex + 1} of {questions.length}</span>
                                <span>{Math.round(((currentIndex + 1) / questions.length) * 100)}%</span>
                            </div>

                            <div className="progress-track">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                                />
                            </div>

                            <div className="question-card">
                                <div className="question-meta">
                                    <span>{currentQuestion.question_type}</span>
                                    <span>{currentQuestion.difficulty}</span>
                                </div>
                                <h2>{currentQuestion.question}</h2>
                                <p><strong>Interviewer:</strong> Please explain your answer clearly and include an example where relevant.</p>
                            </div>

                            <div className="form-group">
                                <label>Your Answer</label>
                                <textarea
                                    rows="7"
                                    placeholder="Type your answer as if you were speaking to the interviewer..."
                                    value={answer}
                                    onChange={(event) => setAnswer(event.target.value)}
                                    disabled={!!evaluation || loading === "evaluation"}
                                />
                            </div>

                            {!evaluation && (
                                <button
                                    className="primary-button"
                                    onClick={handleSubmitAnswer}
                                    disabled={loading !== ""}
                                >
                                    {loading === "evaluation" ? "Gemini is Evaluating..." : "Submit Answer for Evaluation →"}
                                </button>
                            )}

                            {evaluation && (
                                <div className="evaluation-card">
                                    <div className="evaluation-score">
                                        <div className="score-circle">{evaluation.score}/10</div>
                                        <div>
                                            <h3>AI Answer Evaluation</h3>
                                            <p>{evaluation.feedback}</p>
                                        </div>
                                    </div>

                                    <div className="feedback-grid">
                                        <div>
                                            <h4>✓ Strengths</h4>
                                            <ul>
                                                {evaluation.strengths?.map((item, index) => <li key={index}>{item}</li>)}
                                            </ul>
                                        </div>
                                        <div>
                                            <h4>! Areas to Improve</h4>
                                            <ul>
                                                {evaluation.weaknesses?.map((item, index) => <li key={index}>{item}</li>)}
                                            </ul>
                                        </div>
                                    </div>

                                    <h4>Improvement Suggestions</h4>
                                    <ul>
                                        {evaluation.improvement_suggestions?.map((item, index) => <li key={index}>{item}</li>)}
                                    </ul>

                                    <div className="improved-answer">
                                        <h4>Suggested Improved Answer</h4>
                                        <p>{evaluation.improved_answer}</p>
                                    </div>

                                    <button className="primary-button" onClick={handleNextQuestion}>
                                        {currentIndex + 1 === questions.length ? "Finish Mock Interview" : "Next Question →"}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </section>

                {/* PERFORMANCE REPORT */}
                <section id="results" className="panel page-section">
                    <div className="panel-heading">
                        <div>
                            <p className="step-label">STEP 04 · RESULTS</p>
                            <h2>Performance Report</h2>
                            <p>Your mock interview scores and feedback.</p>
                        </div>
                        <span className="step-icon">✓</span>
                    </div>

                    {!interviewCompleted ? (
                        <div className="empty-state">
                            <h3>Your report will appear here after the mock interview</h3>
                            <p>Complete the mock interview to see your average score, strengths and areas to improve.</p>
                        </div>
                    ) : (
                        <>
                            <div className="analysis-score">
                                <div className="score-circle">{averageScore}</div>
                                <div>
                                    <h3>Average Answer Score / 10</h3>
                                    <p>You completed {completedEvaluations.length} out of {questions.length} evaluated questions.</p>
                                </div>
                            </div>

                            {evaluations.map((item, index) => item && (
                                <div className="history-card" key={index}>
                                    <h3>Question {index + 1}</h3>
                                    <p>{item.question}</p>
                                    <strong>Score: {item.result.score}/10</strong>
                                    <p>{item.result.feedback}</p>
                                </div>
                            ))}

                            <button className="primary-button" onClick={handleRestart}>
                                Practise Again
                            </button>
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}

export default App;
