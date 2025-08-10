import React, { useState } from "react";

function App() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const API = import.meta.env.VITE_API || "http://localhost:5000";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API}/api/shorten`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
      else setResult({ error: data.error || "Error" });
    } catch (err) {
      setResult({ error: "Network error" });
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      height: "100vh",
      width: "100vw",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      background: "linear-gradient(135deg, #0f0f0f, #1a1a1a)",
      color: "#fff",
      fontFamily: "Arial, sans-serif",
      padding: "20px",
      boxSizing: "border-box",
    },
    heading: {
      fontSize: "2.5rem",
      marginBottom: "20px",
      color: "#00ffcc",
      textAlign: "center",
    },
    form: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      width: "100%",
      maxWidth: "800px",
    },
    input: {
      padding: "15px",
      fontSize: "18px",
      border: "2px solid #00ffcc",
      borderRadius: "8px",
      background: "#111",
      color: "#fff",
      outline: "none",
      width: "100%",
    },
    button: {
      padding: "15px",
      fontSize: "18px",
      border: "none",
      borderRadius: "8px",
      background: "#00ffcc",
      color: "#000",
      cursor: "pointer",
      fontWeight: "bold",
      transition: "0.3s",
    },
    buttonHover: {
      background: "#00e6b8",
    },
    resultBox: {
      marginTop: "20px",
      textAlign: "center",
      fontSize: "1.2rem",
    },
    link: {
      textDecoration: "none",
      color: "#00ffcc",
      fontWeight: "bold",
      fontSize: "1.3rem",
    },
    code: {
      fontFamily: "monospace",
      background: "#222",
      color: "#ffeb3b",
      fontWeight: "bold",
      borderRadius: "6px",
      padding: "4px 10px",
      fontSize: "1.2rem",
    },
    error: {
      color: "red",
      fontWeight: "bold",
    },
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}> URL Shortener</h1>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          placeholder="https://example.com/very/long/path"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={styles.input}
        />
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Shortening..." : "Shorten"}
        </button>
      </form>

      {result && (
        <div style={styles.resultBox}>
          {result.error ? (
            <div style={styles.error}>{result.error}</div>
          ) : (
            <>
              <p>
                 Short URL:{" "}
                <a
                  href={result.short_url}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.link}
                >
                  {result.short_url}
                </a>
              </p>
              <p>
                 Short code:{" "}
                <code style={styles.code}>{result.short_code}</code>
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
