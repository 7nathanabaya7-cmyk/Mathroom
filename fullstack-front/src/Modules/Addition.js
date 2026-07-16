import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Addition() {
  const navigate = useNavigate();
  
  const [user, setUser] = useState(null);
  const [nums, setNums] = useState({ a: 0, b: 0 });
  const [answers, setAnswers] = useState({ q1: "" });
  const [feedback, setFeedback] = useState({ q1: "" });
  const [isAnswered, setIsAnswered] = useState(false);

  const [moduleCount, setModuleCount] = useState(() => {
    const saved = localStorage.getItem("currentModuleCount");
    return saved ? parseInt(saved) : 0;
  });

  useEffect(() => {
    const fetchUserData = async () => {
      const email = localStorage.getItem("userEmail");
      try {
        const res = await axios.get(`http://localhost:8080/user/email/${email}`);
        setUser(res.data);
        if (moduleCount < 5) {
          generateQuestion(res.data.level || 1);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUserData();
  }, []); 

  useEffect(() => {
    localStorage.setItem("currentModuleCount", moduleCount.toString());
  }, [moduleCount]);

  const generateQuestion = (currentLevel) => {
    const max = currentLevel * 10;
    const min = currentLevel > 1 ? (currentLevel - 1) * 5 : 1;
    setNums({
      a: Math.floor(Math.random() * (max - min + 1)) + min,
      b: Math.floor(Math.random() * (max - min + 1)) + min
    });
  };

  const checkAnswer = async () => {
    const correctAnswer = nums.a + nums.b;
    
    if (parseInt(answers.q1) === correctAnswer) {
      setFeedback({ q1: "Correct! 🎉" });
      setIsAnswered(true); 

      try {
        const response = await axios.put(`http://localhost:8080/user/${user.id}/update-correct`);
        const updatedUser = response.data;

        if (updatedUser.level > user.level) {
          alert(`Level Up! You are now Level ${updatedUser.level} 🚀`);
        }
        
        setUser({ ...user, ...updatedUser });
      } catch (err) {
        console.error("Sync error:", err);
      }
    } else {
      setFeedback({ q1: "Try again! 🤔" });
    }
  };

  const handleNextQuestion = () => {
    const nextCount = moduleCount + 1;
    
    if (nextCount >= 5) {
      setModuleCount(5);
    } else {
      setModuleCount(nextCount);
      setIsAnswered(false);
      setAnswers({ q1: "" });
      setFeedback({ q1: "" });
      generateQuestion(user.level);
    }
  };

  const resetAndNavigate = (path) => {
    localStorage.removeItem("currentModuleCount");
    setModuleCount(0);
    navigate(path);
  };

  return (
    <div className="container py-5">
      <div className="card shadow-sm p-4 border-0 rounded-4">
        <h2 className="fw-bold text-primary">Addition</h2>
        
        <div className="d-flex justify-content-between mb-2">
          <span className="text-muted">Level: {user?.level || 1}</span>
          <span className="fw-bold text-success">{user?.totalCorrect || 0} Total Correct</span>
        </div>
        
        <div className="progress mb-4" style={{ height: '10px' }}>
          <div 
            className="progress-bar bg-success" 
            style={{ 
              width: `${((user?.totalCorrect || 0) / 25) * 100}%`,
              transition: 'width 0.5s ease-in-out'
            }}
          ></div>
        </div>

        <hr />

        {moduleCount < 5 ? (
          <>
            <h5>What is <b>{nums.a} + {nums.b}</b>?</h5>
            
            <div className="d-flex mt-3">
              <input 
                type="number" 
                className="form-control w-25 me-3" 
                value={answers.q1} 
                disabled={isAnswered}
                autoFocus 
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    isAnswered ? handleNextQuestion() : checkAnswer();
                  }
                }} 
                onChange={(e) => setAnswers({ q1: e.target.value })} 
              />
              
              {!isAnswered ? (
                <button className="btn btn-success" onClick={checkAnswer}>Check</button>
              ) : (
                <button className="btn btn-primary" onClick={handleNextQuestion}>
                  Next Question →
                </button>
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
            <button className="btn btn-primary btn-lg w-100 mb-2" onClick={() => resetAndNavigate("/questions")}>
              Continue Path
            </button>
          </div>
        )}

        <button className="btn btn-link text-muted mt-4 text-decoration-none" onClick={() => resetAndNavigate("/")}>
          ← Back Home
        </button>
      </div>
    </div>
  );
}