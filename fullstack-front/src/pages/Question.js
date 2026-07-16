import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Question() {
  //useNavigate for redirection, loading state for error handling
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const modules = [
    "/WholeNumbers",
    "/Addition",
    "/Subtraction",
    "/Multiplication"
  ];

  useEffect(() => {
    const redirectToRandomModule = async () => {
      const email = localStorage.getItem("userEmail");
      if (!email) {
        navigate("/");
        return;
      }

      try {
        await axios.get(`http://localhost:8080/user/email/${email}`);
        const randomPath = modules[Math.floor(Math.random() * modules.length)];
        
        // loading screen for better UX
        setTimeout(() => {
          navigate(randomPath);
        }, 800);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };

    redirectToRandomModule();
  }, [navigate]);

  if (!loading) {
    return (
      <div className="container py-5 text-center">
        <h2 className="text-danger">Failed to load learning path.</h2>
        <button className="btn btn-primary mt-3" onClick={() => navigate("/")}>Return Home</button>
      </div>
    );
  }

  return (
    <div className="container vh-100 d-flex flex-column justify-content-center align-items-center">
      {/* Simple loading spinner and message while redirecting */}
      <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
      <h3 className="fw-bold text-secondary">Selecting your next module...</h3>
      <p className="text-muted">Analyzing your progress and picking a challenge.</p>
    </div>
  );
}