import { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [file, setFile] = useState(null);

  const [length, setLength] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  // ==============================
  // SUMMARIZE
  // ==============================

  const handleSummarize = async () => {
    setError("");
    setSummary("");
    setCopied(false);

    if (!text.trim() && !file) {
      setError("Please enter some text or upload a PDF.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      if (text.trim()) {
        formData.append("text", text);
      }

      if (file) {
        formData.append("pdf", file);
      }

      formData.append("length", length);

      const res = await fetch("http://localhost:5000/summarize", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setSummary(data.summary || "No summary generated.");
    } catch (error) {
      console.error(error);
      setError(error.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // FILE SELECT
  // ==============================

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    if (!selectedFile) {
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setError("Please select a PDF file.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("PDF size must be less than 10 MB.");
      setFile(null);
      return;
    }

    setError("");
    setFile(selectedFile);
    setSummary("");
  };

  // ==============================
  // CLEAR
  // ==============================

  const handleClear = () => {
    setText("");
    setSummary("");
    setFile(null);
    setError("");
    setCopied(false);

    const fileInput = document.getElementById("pdf-upload");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // ==============================
  // COPY
  // ==============================

  const handleCopy = async () => {
    if (!summary) return;

    try {
      await navigator.clipboard.writeText(summary);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error(error);
      setError("Unable to copy the summary.");
    }
  };

  // ==============================
  // DOWNLOAD
  // ==============================

  const handleDownload = () => {
    if (!summary) return;

    const blob = new Blob([summary], {
      type: "text/plain",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "ai-summary.txt";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ==============================
  // COUNTERS
  // ==============================

  const characterCount = text.length;

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <header style={styles.header}>

        <div style={styles.logo}>
          AI Summarizer
        </div>

        <div style={styles.badge}>
          Powered by Hugging Face
        </div>

      </header>


      {/* MAIN */}

      <main style={styles.main}>

        {/* HERO */}

        <section style={styles.hero}>

          <div style={styles.heroBadge}>
            ✨ AI-Powered Summarization
          </div>

          <h1 style={styles.title}>
            <span style={styles.titleGradient}>
              Turn long content into
            </span>{" "}
            <span style={styles.titleGradient}>
              clear summaries
            </span>
          </h1>

          <p style={styles.subtitle}>
            Paste your text or upload a PDF and let AI extract the most important information for you.
          </p>

        </section>


        {/* INPUT CARD */}

        <section style={styles.card}>

          <div style={styles.sectionHeader}>

            <h2 style={styles.sectionTitle}>
              Your Content
            </h2>

            <p style={styles.sectionSubtitle}>
              Enter text or upload a PDF document.
            </p>

          </div>


          {/* TEXTAREA */}

          <textarea
            rows="10"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            placeholder="Paste the text you want to summarize..."
            style={styles.textarea}
          />


          {/* STATS */}

          <div style={styles.stats}>

            <span>
              {characterCount.toLocaleString()} characters
            </span>

            <span>
              {wordCount.toLocaleString()} words
            </span>

          </div>


          {/* DIVIDER */}

          <div style={styles.divider}>

            <span style={styles.dividerLine}></span>

            <span style={styles.orText}>
              OR
            </span>

            <span style={styles.dividerLine}></span>

          </div>


          {/* PDF UPLOAD */}

          <label
            htmlFor="pdf-upload"
            style={styles.uploadArea}
          >

            <div style={styles.uploadIcon}>
              📄
            </div>

            <div>

              <div style={styles.uploadTitle}>
                Upload a PDF
              </div>

              <div style={styles.uploadSubtitle}>
                Click to choose a PDF file
              </div>

            </div>

          </label>


          <input
            id="pdf-upload"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />


          {/* SELECTED FILE */}

          {file && (

            <div style={styles.fileBox}>

              <div style={styles.fileIcon}>
                📑
              </div>

              <div style={styles.fileInfo}>

                <strong style={styles.fileName}>
                  {file.name}
                </strong>

                <span style={styles.fileSize}>
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </span>

              </div>

              <button
                onClick={() => {
                  setFile(null);

                  const fileInput =
                    document.getElementById("pdf-upload");

                  if (fileInput) {
                    fileInput.value = "";
                  }
                }}
                style={styles.removeButton}
              >
                ×
              </button>

            </div>

          )}


          {/* ERROR */}

          {error && (

            <div style={styles.errorBox}>
              ⚠️ {error}
            </div>

          )}


          {/* SUMMARY LENGTH */}

          <div style={styles.lengthSection}>

            <h3 style={styles.lengthTitle}>
              Summary Length
            </h3>

            <div style={styles.lengthOptions}>

              <button
                onClick={() => setLength("short")}
                style={{
                  ...styles.lengthButton,
                  ...(length === "short"
                    ? styles.lengthButtonActive
                    : {}),
                }}
              >

                <strong style={styles.optionTitle}>
                  Short
                </strong>

                <span style={styles.optionText}>
                  Quick overview
                </span>

              </button>


              <button
                onClick={() => setLength("medium")}
                style={{
                  ...styles.lengthButton,
                  ...(length === "medium"
                    ? styles.lengthButtonActive
                    : {}),
                }}
              >

                <strong style={styles.optionTitle}>
                  Medium
                </strong>

                <span style={styles.optionText}>
                  Balanced summary
                </span>

              </button>


              <button
                onClick={() => setLength("detailed")}
                style={{
                  ...styles.lengthButton,
                  ...(length === "detailed"
                    ? styles.lengthButtonActive
                    : {}),
                }}
              >

                <strong style={styles.optionTitle}>
                  Detailed
                </strong>

                <span style={styles.optionText}>
                  More information
                </span>

              </button>

            </div>

          </div>


          {/* ACTIONS */}

          <div style={styles.actions}>

            <button
              onClick={handleSummarize}
              disabled={loading}
              style={{
                ...styles.summarizeButton,
                ...(loading
                  ? styles.summarizeButtonDisabled
                  : {}),
              }}
            >

              {loading ? (
                <>
                  <span style={styles.spinner}></span>
                  Summarizing...
                </>
              ) : (
                <>
                  ✨ Summarize
                </>
              )}

            </button>


            <button
              onClick={handleClear}
              style={styles.clearButton}
            >
              Clear
            </button>

          </div>

        </section>


        {/* SUMMARY */}

        {summary && (

          <section style={styles.summaryCard}>

            <div style={styles.summaryHeader}>

              <div>

                <div style={styles.summaryLabel}>
                  AI GENERATED
                </div>

                <h2 style={styles.summaryTitle}>
                  Your Summary
                </h2>

              </div>


              <div style={styles.summaryActions}>

                <button
                  onClick={handleCopy}
                  style={styles.secondaryButton}
                >
                  {copied ? "✓ Copied" : "📋 Copy"}
                </button>


                <button
                  onClick={handleDownload}
                  style={styles.secondaryButton}
                >
                  ↓ Download
                </button>

              </div>

            </div>


            <div style={styles.summaryContent}>

              <p style={styles.summaryText}>
                {summary}
              </p>

            </div>


            <div style={styles.summaryFooter}>

              <span>
                Summary length: {length}
              </span>

              <span>
                Generated by AI
              </span>

            </div>

          </section>

        )}


        {/* FEATURES */}

        <section style={styles.features}>

          <div style={styles.feature}>

            <div style={styles.featureIcon}>
              ⚡
            </div>

            <div>

              <h3 style={styles.featureTitle}>
                Fast
              </h3>

              <p style={styles.featureText}>
                Quickly summarize long documents.
              </p>

            </div>

          </div>


          <div style={styles.feature}>

            <div style={styles.featureIcon}>
              📄
            </div>

            <div>

              <h3 style={styles.featureTitle}>
                PDF Support
              </h3>

              <p style={styles.featureText}>
                Upload PDF documents up to 10 MB.
              </p>

            </div>

          </div>


          <div style={styles.feature}>

            <div style={styles.featureIcon}>
              🔒
            </div>

            <div>

              <h3 style={styles.featureTitle}>
                Simple
              </h3>

              <p style={styles.featureText}>
                No complicated setup for users.
              </p>

            </div>

          </div>

        </section>

      </main>


      {/* FOOTER */}

      <footer style={styles.footer}>
        AI Text Summarizer • Built with React,
        Node.js & Hugging Face
      </footer>

    </div>
  );
}


// ==========================================
// STYLES
// ==========================================

const styles = {

  page: {
    minHeight: "100vh",
    background: "#f7f8fc",
    color: "#172033",
    fontFamily: "Inter, Arial, Helvetica, sans-serif",
  },


  // HEADER

  header: {
    height: "70px",
    background: "#ffffff",
    borderBottom: "1px solid #e8ebf2",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 6%",
    boxSizing: "border-box",
  },

  logo: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#172033",
  },

  badge: {
    fontSize: "13px",
    color: "#5f6b7a",
    background: "#f1f4f9",
    padding: "8px 12px",
    borderRadius: "20px",
  },


  // MAIN

  main: {
    maxWidth: "950px",
    margin: "0 auto",
    padding: "60px 20px",
  },


  // HERO

  hero: {
    textAlign: "center",
    marginBottom: "45px",
  },

  heroBadge: {
    display: "inline-block",
    padding: "8px 14px",
    borderRadius: "20px",
    background: "#eef4ff",
    color: "#2563eb",
    fontSize: "13px",
    fontWeight: "700",
    marginBottom: "18px",
  },

  title: {
    fontSize: "48px",
    lineHeight: "1.15",
    margin: "0 auto 18px",
    maxWidth: "1000px",
    letterSpacing: "-1.5px",
    fontWeight: "800",
    whiteSpace: "nowrap",
  },

  // GEMINI-STYLE GRADIENT
  titleGradient: {
    background:
      "linear-gradient(90deg, #4285F4 0%, #7B61FF 28%, #C45AD9 48%, #F28B30 68%, #2563EB 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },

  subtitle: {
    maxWidth: "950px",
    margin: "0 auto",
    color: "#687386",
    fontSize: "18px",
    lineHeight: "1.6",
    whiteSpace: "nowrap",
  },


  // CARD

  card: {
    background: "#ffffff",
    border: "1px solid #e5e9f0",
    borderRadius: "18px",
    padding: "30px",
    boxShadow: "0 10px 35px rgba(30, 45, 70, 0.07)",
  },

  sectionHeader: {
    marginBottom: "18px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "22px",
    color: "#172033",
    fontWeight: "700",
  },

  sectionSubtitle: {
    margin: "6px 0 0",
    color: "#7b8494",
    fontSize: "14px",
  },


  // TEXTAREA

  textarea: {
    width: "100%",
    minHeight: "230px",
    boxSizing: "border-box",
    border: "1px solid #dce1e9",
    borderRadius: "12px",
    padding: "16px",
    fontSize: "16px",
    lineHeight: "1.6",
    resize: "vertical",
    outline: "none",
    fontFamily: "inherit",
    color: "#172033",
    backgroundColor: "#ffffff",
    caretColor: "#2563eb",
  },


  // STATS

  stats: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "18px",
    color: "#6b7280",
    fontSize: "12px",
    marginTop: "8px",
  },


  // DIVIDER

  divider: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    margin: "25px 0",
  },

  dividerLine: {
    height: "1px",
    background: "#e7eaf0",
    flex: 1,
  },

  orText: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#8a94a6",
  },


  // UPLOAD

  uploadArea: {
    border: "2px dashed #cfd6e2",
    borderRadius: "12px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "14px",
    cursor: "pointer",
    background: "#fafbfc",
  },

  uploadIcon: {
    fontSize: "30px",
  },

  uploadTitle: {
    fontWeight: "700",
    fontSize: "15px",
    color: "#172033",
  },

  uploadSubtitle: {
    color: "#8992a1",
    fontSize: "13px",
    marginTop: "3px",
  },


  // FILE

  fileBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "#f5f8ff",
    border: "1px solid #dce7ff",
    borderRadius: "10px",
    padding: "12px 14px",
    marginTop: "12px",
  },

  fileIcon: {
    fontSize: "24px",
  },

  fileInfo: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    gap: "3px",
  },

  fileName: {
    fontSize: "14px",
    color: "#172033",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  fileSize: {
    fontSize: "12px",
    color: "#7b8494",
  },

  removeButton: {
    border: "none",
    background: "transparent",
    fontSize: "22px",
    color: "#596579",
    cursor: "pointer",
  },


  // ERROR

  errorBox: {
    marginTop: "15px",
    padding: "12px 15px",
    background: "#fff1f1",
    border: "1px solid #ffd2d2",
    color: "#c0392b",
    borderRadius: "9px",
    fontSize: "14px",
  },


  // LENGTH

  lengthSection: {
    marginTop: "28px",
  },

  lengthTitle: {
    fontSize: "15px",
    marginBottom: "12px",
    color: "#172033",
    fontWeight: "700",
  },

  lengthOptions: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
  },

  lengthButton: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    textAlign: "left",
    padding: "14px",
    border: "1px solid #dce1e9",
    borderRadius: "10px",
    background: "#ffffff",
    cursor: "pointer",
    color: "#172033",
  },

  lengthButtonActive: {
    border: "2px solid #2563eb",
    background: "#f1f6ff",
  },

  optionTitle: {
    color: "#172033",
    fontSize: "14px",
  },

  optionText: {
    color: "#6b7280",
    fontSize: "12px",
  },


  // ACTIONS

  actions: {
    display: "flex",
    gap: "12px",
    marginTop: "28px",
  },

  summarizeButton: {
    flex: 1,
    border: "none",
    borderRadius: "10px",
    padding: "15px",
    background: "#2563eb",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },

  summarizeButtonDisabled: {
    background: "#8daeea",
    color: "#ffffff",
    cursor: "not-allowed",
  },

  clearButton: {
    padding: "15px 24px",
    border: "1px solid #dce1e9",
    borderRadius: "10px",
    background: "#ffffff",
    color: "#344054",
    fontSize: "15px",
    cursor: "pointer",
  },

  spinner: {
    width: "15px",
    height: "15px",
    border: "2px solid rgba(255,255,255,0.5)",
    borderTop: "2px solid #ffffff",
    borderRadius: "50%",
    display: "inline-block",
  },


  // SUMMARY

  summaryCard: {
    marginTop: "28px",
    background: "#ffffff",
    border: "1px solid #e5e9f0",
    borderRadius: "18px",
    padding: "30px",
    boxShadow: "0 10px 35px rgba(30, 45, 70, 0.07)",
  },

  summaryHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
  },

  summaryLabel: {
    color: "#2563eb",
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "1px",
    marginBottom: "5px",
  },

  summaryTitle: {
    margin: 0,
    fontSize: "24px",
    color: "#172033",
    fontWeight: "700",
  },

  summaryActions: {
    display: "flex",
    gap: "8px",
  },

  secondaryButton: {
    padding: "9px 14px",
    border: "1px solid #dce1e9",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#344054",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },

  summaryContent: {
    marginTop: "22px",
    padding: "20px",
    background: "#f8f9fc",
    borderRadius: "12px",
  },

  summaryText: {
    margin: 0,
    fontSize: "17px",
    lineHeight: "1.8",
    color: "#172033",
    whiteSpace: "pre-line",
  },

  summaryFooter: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "15px",
    color: "#7b8494",
    fontSize: "12px",
  },


  // FEATURES

  features: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "15px",
    marginTop: "25px",
  },

  feature: {
    background: "#ffffff",
    border: "1px solid #e5e9f0",
    borderRadius: "12px",
    padding: "18px",
    display: "flex",
    gap: "12px",
  },

  featureIcon: {
    fontSize: "22px",
  },

  featureTitle: {
    margin: "0 0 5px",
    fontSize: "14px",
    color: "#172033",
    fontWeight: "700",
  },

  featureText: {
    margin: 0,
    fontSize: "12px",
    color: "#7b8494",
    lineHeight: "1.5",
  },


  // FOOTER

  footer: {
    textAlign: "center",
    padding: "30px 20px",
    color: "#8992a1",
    fontSize: "13px",
  },
};

export default App;