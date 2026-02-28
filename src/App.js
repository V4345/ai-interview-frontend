import React, { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// 🔥 LIVE BACKEND URL
const API_BASE = "https://ai-interview-backend-wp6v.onrender.com";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const [role, setRole] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [totalScore, setTotalScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [history, setHistory] = useState([]);
  const [view, setView] = useState("home");

  useEffect(() => {
    if (token) setIsLoggedIn(true);
  }, [token]);

  // ---------------- AUTH ----------------

  const registerUser = async () => {
    const response = await fetch(`${API_BASE}/api/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();
    alert(data.message || data.error);
  };

  const loginUser = async () => {
    const response = await fetch(`${API_BASE}/api/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (data.access) {
      localStorage.setItem("token", data.access);
      setToken(data.access);
      setIsLoggedIn(true);
    } else {
      alert("Invalid credentials");
    }
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    setToken("");
    setIsLoggedIn(false);
    setView("home");
  };

  // ---------------- INTERVIEW ----------------

  const startInterview = async () => {
    const response = await fetch(`${API_BASE}/api/start/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    });

    const data = await response.json();
    setQuestions(data);
    setCurrentIndex(0);
    setTotalScore(0);
    setCompleted(false);
    setView("interview");
  };

  const submitAnswer = async () => {
    const response = await fetch(`${API_BASE}/api/submit/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        question_id: questions[currentIndex].id,
        answer,
      }),
    });

    const data = await response.json();
    setTotalScore((prev) => prev + data.score);
    setAnswer("");

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCompleted(true);
    }
  };

  // ---------------- HISTORY ----------------

  const fetchHistory = async () => {
    const response = await fetch(`${API_BASE}/api/history/`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json();
    setHistory(data);
    setView("history");
  };

  const showDashboard = async () => {
    const response = await fetch(`${API_BASE}/api/history/`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json();
    setHistory(data);
    setView("dashboard");
  };

  // ---------------- DASHBOARD CALCULATIONS ----------------

  const totalInterviews = history.length;
  const bestScore =
    history.length > 0
      ? Math.max(...history.map((item) => item.total_score))
      : 0;

  const averageScore =
    history.length > 0
      ? (
          history.reduce((sum, item) => sum + item.total_score, 0) /
          history.length
        ).toFixed(2)
      : 0;

  const chartData = {
    labels: history.map((_, index) => `Interview ${index + 1}`),
    datasets: [
      {
        label: "Score Trend",
        data: history.map((item) => item.total_score),
        borderColor: "#4CAF50",
        backgroundColor: "rgba(76,175,80,0.2)",
        tension: 0.4,
      },
    ],
  };

  // ---------------- LOGIN SCREEN ----------------

  if (!isLoggedIn) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h2>{isRegister ? "Register" : "Login"}</h2>

          <input
            style={styles.input}
            placeholder="Username"
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            style={styles.input}
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            style={styles.button}
            onClick={isRegister ? registerUser : loginUser}
          >
            {isRegister ? "Register" : "Login"}
          </button>

          <p style={styles.link} onClick={() => setIsRegister(!isRegister)}>
            {isRegister
              ? "Already have an account? Login"
              : "Create new account"}
          </p>
        </div>
      </div>
    );
  }

  // ---------------- MAIN APP ----------------

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2>AI Interview Platform</h2>

        <div style={{ marginBottom: 20 }}>
          <button style={styles.navBtn} onClick={() => setView("home")}>
            Home
          </button>
          <button style={styles.navBtn} onClick={fetchHistory}>
            History
          </button>
          <button style={styles.navBtn} onClick={showDashboard}>
            Dashboard
          </button>
          <button style={styles.navBtn} onClick={logoutUser}>
            Logout
          </button>
        </div>

        {view === "home" && (
          <>
            <input
              style={styles.input}
              placeholder="Enter Role"
              onChange={(e) => setRole(e.target.value)}
            />
            <button style={styles.button} onClick={startInterview}>
              Start Interview
            </button>
          </>
        )}

        {view === "interview" && !completed && (
          <>
            <p>
              Question {currentIndex + 1} of {questions.length}
            </p>
            <p>{questions[currentIndex]?.text}</p>

            <textarea
              style={styles.textarea}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />

            <button style={styles.button} onClick={submitAnswer}>
              Submit
            </button>
          </>
        )}

        {completed && (
          <div>
            <h3>Interview Completed 🎉</h3>
            <p>Total Score: {totalScore}</p>
          </div>
        )}

        {view === "history" && (
          <div>
            <h3>Interview History</h3>
            {history.map((item) => (
              <div key={item.id} style={styles.historyCard}>
                <p>{item.role}</p>
                <p>Score: {item.total_score}</p>
              </div>
            ))}
          </div>
        )}

        {view === "dashboard" && (
          <div>
            <h3>Dashboard</h3>
            <p>Total Interviews: {totalInterviews}</p>
            <p>Average Score: {averageScore}</p>
            <p>Best Score: {bestScore}</p>
            <Line data={chartData} />
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    backgroundColor: "#f4f6f9",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "white",
    padding: "40px",
    borderRadius: "12px",
    width: "700px",
    textAlign: "center",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
  },
  textarea: {
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
  },
  button: {
    padding: "10px 20px",
    marginBottom: "10px",
  },
  navBtn: {
    marginRight: "10px",
    padding: "6px 12px",
  },
  historyCard: {
    border: "1px solid #ddd",
    padding: "10px",
    marginBottom: "10px",
  },
  link: {
    marginTop: "15px",
    color: "blue",
    cursor: "pointer",
  },
};

export default App;