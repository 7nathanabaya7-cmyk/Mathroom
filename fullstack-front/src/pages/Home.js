import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadUser();
  }, []);

  //arrow function to load user data
  const loadUser = async () => {
    try {
      const email = localStorage.getItem("userEmail");
      if (email) {
        const res = await axios.get(`http://localhost:8080/user/email/${email}`);
        setUser(res.data);
      }
    } catch (error) {
      //exception handler
      console.error("Error loading user progress", error);
    }
  };

  const currentLevelProgress = user?.totalCorrect ? (user.totalCorrect % 25) : 0;
  const progressPercentage = Math.round((currentLevelProgress / 25) * 100);

  return (
    <div className="container-fluid vh-100 p-0">
      <div className="row g-0 h-100">
        <div className="col-md-4 col-lg-3 d-flex flex-column text-white shadow">
          <div className="p-5" style={{ backgroundColor: '#89b4f7', flex: '1' }}>
            <h6 className="text-uppercase small mb-3">Up Next</h6>
            <h2 className="fw-bold mb-4">Whole Numbers</h2>
            <button 
              className="btn btn-light rounded-pill px-4 fw-bold shadow-sm"
              onClick={() => navigate("/questions")}
            >
              Continue My Path
            </button>
          </div>

          <div className="p-5" style={{ backgroundColor: '#2c3e50', flex: '1.5' }}>
            <h4 className="border-bottom border-secondary pb-2 mb-4">To do:</h4>
            <ul className="list-unstyled lh-lg">
              <li><span className="text-primary me-2">●</span> Module 1 - Whole Numbers</li>
              <li><span className="text-warning me-2">●</span> Module 2 - Addition</li>
              <li><span className="text-warning me-2">●</span> Module 3 - Subtraction</li>
              <li><span className="text-warning me-2">●</span> Module 4 - Multiplication</li>
            </ul>
          </div>
        </div>

        <div className="col-md-8 col-lg-9 d-flex flex-column align-items-center justify-content-center bg-white">
          <div className="w-75 text-center">
            <h1 className="display-4 fw-bold mb-2">{progressPercentage}%</h1>
            <p className="text-muted mb-4">Progress to Level {(user?.level || 1) + 1}</p>

            <div className="progress mb-2" style={{ height: "30px", borderRadius: "15px" }}>
              <div 
                className="progress-bar progress-bar-striped progress-bar-animated bg-primary" 
                role="progressbar" 
                style={{ width: `${progressPercentage}%` }} 
                aria-valuenow={currentLevelProgress} 
                aria-valuemin="0" 
                aria-valuemax="25"
              ></div>
            </div>
            <p className="small fw-bold text-secondary mb-4">{currentLevelProgress} / 25 Correct Answers</p>

            <div className="card border-0 bg-light p-4 rounded-4 shadow-sm">
              <h5 className="text-secondary fw-normal">
                {progressPercentage === 0 && user?.totalCorrect > 0 ? 
                  "Level Up! 🚀 You've started your journey to the next level!" :
                  `Keep going! You need ${25 - currentLevelProgress} more correct answers to reach Level ${(user?.level || 1) + 1}.`
                }
              </h5>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}