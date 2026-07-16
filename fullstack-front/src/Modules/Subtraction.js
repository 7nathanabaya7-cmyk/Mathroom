import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Subtraction() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({ q1: "" });
  const [feedback, setFeedback] = useState({ q1: "" });
  const [nums, setNums] = useState({ a: 0, b: 0 });
  const [user, setUser] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false); // Controls button toggle

  const [moduleCount, setModuleCount] = useState(() => {
    const saved = localStorage.getItem("subModuleCount");
    return saved ? parseInt(saved) : 0;
  });

  useEffect(() => {
    const fetchUserData = async () => {
      const email = localStorage.getItem("userEmail");
      try {
        const res = await axios.get(`http://localhost:8080/user/email/${email}`);
        setUser(res.data);
        generateQuestion(res.data.level || 1);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    localStorage.setItem("subModuleCount", moduleCount.toString());
  }, [moduleCount]);

  const generateQuestion = (level) => {
    const maxA = level * 15 + 20; 
    const minA = level * 5 + 10;
    const a = Math.floor(Math.random() * (maxA - minA + 1)) + minA;
    const b = Math.floor(Math.random() * (a - 1)) + 1;
    setNums({ a, b });
  };

  const checkAnswer = async () => {
    const userAnswer = parseInt(answers.q1);
    const correctAnswer = nums.a - nums.b;
    
    if (userAnswer === correctAnswer) {
      setFeedback({ q1: "Correct! 🎉" });
      setIsCorrect(true); // Show "Next" button

      const nextTotal = (user.totalCorrect || 0) + 1;
      let currentLevel = user.level || 1;

      try {
        // Update database
        await axios.put(`http://localhost:8080/user/${user.id}/update-correct`, 
          { totalCorrect: nextTotal }, 
          { headers: { 'Content-Type': 'application/json' } }
        );

        if (nextTotal % 25 === 0) {
          await axios.put(`http://localhost:8080/user/${user.id}/levelup`);
          currentLevel += 1;
          alert("Level Up! Difficulty increased! 🚀");
        }

        // Sync local state
        setUser({ ...user, totalCorrect: nextTotal, level: currentLevel });
      } catch (err) {
        console.error("Sync error:", err);
        setUser({ ...user, totalCorrect: nextTotal });
      }
    } else {
      setFeedback({ q1: "Try again! 🤔" });
    }
  };

  const handleNextQuestion = () => {
    const nextCount = moduleCount + 1;
    setModuleCount(nextCount);
    setIsCorrect(false); // Reset toggle
    setAnswers({ q1: "" });
    setFeedback({ q1: "" });
    
    if (nextCount < 5) {
      generateQuestion(user?.level || 1);
    }
  };

  const resetAndNavigate = (path) => {
    localStorage.removeItem("subModuleCount");
    setModuleCount(0);
    navigate(path);
  };

  return (
    <div className="container py-5">
      <div className="card shadow-sm p-4 border-0 rounded-4">
        <h2 className="fw-bold text-primary">Subtraction</h2>
        
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span className="text-muted small fw-bold">Progress to Level {(user?.level || 1) + 1}</span>
            <span className="text-primary small fw-bold">{user?.totalCorrect % 25} / 25</span>
          </div>
          <div className="progress" style={{ height: '12px', borderRadius: '10px' }}>
            <div 
              className="progress-bar progress-bar-striped progress-bar-animated bg-success" 
              role="progressbar" 
              style={{ width: `${user?.totalCorrect > 0 && user?.totalCorrect % 25 === 0 ? 100 : ((user?.totalCorrect % 25) / 25) * 100}%` }}
            ></div>
          </div>
        </div>

        <hr />

        {moduleCount < 5 ? (
          <div className="py-2">
            <h5>What is <b>{nums.a} - {nums.b}</b>?</h5>
            <div className="d-flex mt-3">
              <input 
                type="number" 
                className="form-control w-25 me-3 shadow-sm" 
                value={answers.q1} 
                disabled={isCorrect} // Disable input after correct answer
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    isCorrect ? handleNextQuestion() : checkAnswer();
                  }
                }} 
                onChange={(e) => setAnswers({ q1: e.target.value })} 
                autoFocus 
              />
              
              {!isCorrect ? (
                <button className="btn btn-success px-4" onClick={checkAnswer}>Check</button>
              ) : (
                <button className="btn btn-primary px-4" onClick={handleNextQuestion}>Next Question →</button>
              )}
            </div>
            {feedback.q1 && (
              <div className={`mt-3 p-3 rounded-3 fw-bold ${feedback.q1.includes("Correct") ? "text-success bg-success bg-opacity-10" : "text-danger bg-danger bg-opacity-10"}`}>
                {feedback.q1}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4">
            <h4 className="text-success fw-bold mb-4">Module Complete! ✨</h4>
            <button className="btn btn-primary btn-lg w-100 shadow" onClick={() => resetAndNavigate("/questions")}>Continue Path</button>
          </div>
        )}

        <button className="btn btn-link text-muted mt-4 text-decoration-none" onClick={() => resetAndNavigate("/")}>← Back Home</button>
      </div>
    </div>
  );
}