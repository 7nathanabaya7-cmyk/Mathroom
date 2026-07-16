import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function WholeNumbers() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({ q1: "" });
  const [feedback, setFeedback] = useState({ q1: "" });
  const [questions, setQuestions] = useState({ num1: 0, digit: 0, expectedPlace: "" });
  const [user, setUser] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false); // Controls button toggle

  const [moduleCount, setModuleCount] = useState(() => {
    const saved = localStorage.getItem("wholeNumbersCount");
    return saved ? parseInt(saved) : 0;
  });

  const generateQuestion = useCallback((level) => {
    let min = 10, range = 90;
    if (level === 1) { min = 10; range = 90; } 
    else if (level === 2) { min = 100; range = 900; } 
    else if (level === 3 || level === 4) { min = 1000; range = 9000; } 
    else { min = 10000; range = 90000; }
    
    const num = Math.floor(min + Math.random() * range);
    const numStr = num.toString();
    const randomIndex = Math.floor(Math.random() * numStr.length);
    const placeMapping = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands"];
    
    // Fixed calculation for actualPlace regardless of string length
    const actualPlace = placeMapping[numStr.length - 1 - randomIndex];
    
    setQuestions({ 
      num1: num, 
      digit: numStr[randomIndex], 
      expectedPlace: actualPlace 
    });
  }, []);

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
  }, [generateQuestion]);

  useEffect(() => {
    localStorage.setItem("wholeNumbersCount", moduleCount.toString());
  }, [moduleCount]);

  const checkAnswer = async () => {
    const input = answers.q1.trim().toLowerCase();
    if (input === questions.expectedPlace) {
      setFeedback({ q1: "Correct! 🎉" });
      setIsCorrect(true);

      const nextTotal = (user.totalCorrect || 0) + 1;
      let currentLevel = user.level || 1;

      try {
        await axios.put(`http://localhost:8080/user/${user.id}/update-correct`, 
          { totalCorrect: nextTotal }, 
          { headers: { 'Content-Type': 'application/json' } }
        );

        if (nextTotal % 25 === 0) {
          await axios.put(`http://localhost:8080/user/${user.id}/levelup`);
          currentLevel += 1;
          alert("Level Up! Difficulty increased! 🚀");
        }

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
    localStorage.removeItem("wholeNumbersCount");
    setModuleCount(0);
    navigate(path);
  };

  return (
    <div className="container py-5">
      <div className="card shadow-sm p-4 border-0 rounded-4">
        <h2 className="fw-bold text-primary mb-0">Whole Numbers</h2>
        <div className="d-flex justify-content-between align-items-center mb-1">
            <span className="text-muted small fw-bold">Progress to Level {(user?.level || 1) + 1}</span>
            <span className="text-primary small fw-bold">{user?.totalCorrect % 25} / 25</span>
        </div>

        {/* Level Progress Bar */}
        <div className="progress mb-4" style={{ height: "8px" }}>
          <div 
            className="progress-bar bg-success" 
            style={{ width: `${user?.totalCorrect > 0 && user?.totalCorrect % 25 === 0 ? 100 : ((user?.totalCorrect % 25) / 25) * 100}%` }}
          ></div>
        </div>

        <hr />

        {moduleCount < 5 ? (
          <div className="py-3">
            <h5 className="lh-base">What is the place value of the digit <span className="badge bg-warning text-dark fs-5">{questions.digit}</span> in the number <span className="text-decoration-underline fw-bold text-dark">{questions.num1}</span>?</h5>
            
            <div className="d-flex mt-4">
              <input 
                type="text" 
                className="form-control form-control-lg w-50 me-3 shadow-sm" 
                placeholder="ones, tens, hundreds..." 
                value={answers.q1} 
                disabled={isCorrect}
                autoFocus 
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    isCorrect ? handleNextQuestion() : checkAnswer();
                  }
                }} 
                onChange={(e) => setAnswers({ q1: e.target.value })} 
              />
              
              {!isCorrect ? (
                <button className="btn btn-primary btn-lg px-4 shadow-sm" onClick={checkAnswer}>Check</button>
              ) : (
                <button className="btn btn-success btn-lg px-4 shadow-sm" onClick={handleNextQuestion}>Next Question →</button>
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
            <div className="display-1 mb-3">🏆</div>
            <h4 className="text-success fw-bold mb-4">Module Complete!</h4>
            <button className="btn btn-primary btn-lg w-100 py-3 shadow" onClick={() => resetAndNavigate("/questions")}>Continue Path</button>
          </div>
        )}

        <button className="btn btn-link text-muted mt-4 text-decoration-none" onClick={() => resetAndNavigate("/")}>← Back Home</button>
      </div>
    </div>
  );
}