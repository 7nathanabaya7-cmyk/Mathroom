import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Multiplication() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({ q1: "" });
  const [feedback, setFeedback] = useState({ q1: "" });
  const [nums, setNums] = useState({ a: 0, b: 0 });
  const [user, setUser] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false);

  const [moduleCount, setModuleCount] = useState(() => {
    const saved = localStorage.getItem("multModuleCount");
    return saved ? parseInt(saved) : 0;
  });

  const generateQuestion = useCallback((level) => {
    let maxA = level * 5; 
    let maxB = level * 2;
    let minA = level > 1 ? (level - 1) * 2 : 2;
    setNums({
      a: Math.floor(Math.random() * (maxA - minA + 1)) + minA,
      b: Math.floor(Math.random() * (maxB - 2 + 1)) + 2
    });
  }, []);

  useEffect(() => {
    const fetchDifficulty = async () => {
      const email = localStorage.getItem("userEmail");
      try {
        const res = await axios.get(`http://localhost:8080/user/email/${email}`);
        setUser(res.data);
        generateQuestion(res.data.level || 1);
      } catch (error) {
        console.error(error);
      }
    };
    fetchDifficulty();
  }, [generateQuestion]);

  useEffect(() => {
    localStorage.setItem("multModuleCount", moduleCount.toString());
  }, [moduleCount]);

  const checkAnswer = async () => {
    const userAnswer = Number(answers.q1);
    const result = nums.a * nums.b;
    
    if (userAnswer === result) {
      setFeedback({ q1: "Correct! 🎉" });
      setIsCorrect(true); // Toggle to show "Next" button

      const nextTotal = (user.totalCorrect || 0) + 1;
      try {
        await axios.put(`http://localhost:8080/user/${user.id}/update-correct`, nextTotal, {
          headers: { 'Content-Type': 'application/json' }
        });
        
        let currentLevel = user.level || 1;
        if (nextTotal % 25 === 0) {
          await axios.put(`http://localhost:8080/user/${user.id}/levelup`);
          currentLevel += 1;
          alert("Level Up! Difficulty increased! 🚀");
        }
        
        setUser(prev => ({ ...prev, totalCorrect: nextTotal, level: currentLevel }));
      } catch (err) {
        console.error(err);
      }
    } else {
      setFeedback({ q1: "Try again! 🤔" });
    }
  };

  const handleNextQuestion = () => {
    const nextModuleCount = moduleCount + 1;
    
    if (nextModuleCount >= 5) {
      setModuleCount(5);
    } else {
      setModuleCount(nextModuleCount);
      generateQuestion(user.level);
      setAnswers({ q1: "" });
      setFeedback({ q1: "" });
      setIsCorrect(false); // Reset for the new question
    }
  };

  const resetAndNavigate = (path) => {
    localStorage.removeItem("multModuleCount");
    setModuleCount(0);
    navigate(path);
  };

  return (
    <div className="container py-5">
      <div className="card shadow-sm p-4 border-0 rounded-4">
        <h2 className="fw-bold text-primary">Multiplication</h2>
        
        <div className="d-flex justify-content-between mb-2">
          <span className="text-muted">Level: {user?.level || 1}</span>
          <span className="fw-bold text-success">{user?.totalCorrect || 0} Total Correct</span>
        </div>

        <div className="progress mb-4" style={{ height: '10px' }}>
          <div 
            className="progress-bar bg-success" 
            style={{ 
              width: `${user?.totalCorrect > 0 && user?.totalCorrect % 25 === 0 
                ? 100 
                : ((user?.totalCorrect % 25) / 25) * 100}%` 
            }}
          ></div>
        </div>

        <hr />
        
        {moduleCount < 5 ? (
          <>
            <h5>What is <b>{nums.a} × {nums.b}</b>?</h5>
            <div className="d-flex mt-3">
              <input 
                type="number" 
                className="form-control w-25 me-3" 
                value={answers.q1} 
                onChange={(e) => setAnswers({ q1: e.target.value })} 
                onKeyDown={(e) => {
                   if(e.key === 'Enter') {
                     isCorrect ? handleNextQuestion() : checkAnswer();
                   }
                }} 
                disabled={isCorrect}
                autoFocus 
              />
              
              {!isCorrect ? (
                <button className="btn btn-success" onClick={checkAnswer}>Check</button>
              ) : (
                <button className="btn btn-primary" onClick={handleNextQuestion}>Next Question →</button>
              )}
            </div>
            {feedback.q1 && (
              <div className={`mt-3 p-3 rounded-3 fw-bold ${feedback.q1.includes("Correct") ? "text-success bg-success bg-opacity-10" : "text-danger bg-danger bg-opacity-10"}`}>
                {feedback.q1}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-3">
            <h4 className="text-success mb-4">Module Complete! ✨</h4>
            <button className="btn btn-primary btn-lg w-100 mb-2" onClick={() => resetAndNavigate("/questions")}>Continue Path</button>
          </div>
        )}
        
        <button className="btn btn-link text-muted mt-4 text-decoration-none" onClick={() => resetAndNavigate("/")}>← Back Home</button>
      </div>
    </div>
  );
}