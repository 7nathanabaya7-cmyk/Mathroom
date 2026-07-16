import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';

export default function Profile() {
  const { email } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  //loads user data once page is loaded
  useEffect(() => {
    loadUser();
  }, [email]);

  const loadUser = async () => {
    try {
      const result = await axios.get(`http://localhost:8080/user/email/${email}`);
      setUser(result.data);
    } catch (err) {
      setError("User not found or server error.");
      console.error(err);
    }
  };

  const deleteAccount = async () => {
    if (window.confirm("Are you sure you want to delete this account? This action cannot be undone.")) {
      try {
        await axios.delete(`http://localhost:8080/user/${user.id}`);
        
        const loggedInEmail = localStorage.getItem("userEmail");
        
        if (loggedInEmail === user.email) {
          localStorage.clear();
          navigate("/register");
        } else {
          navigate("/");
        }
      } catch (err) {
        alert("Failed to delete account.");
        console.error(err);
      }
    }
  };

  if (error) return <div className="container mt-5 alert alert-danger">{error}</div>;
  if (!user) return <div className="container mt-5 text-center">Loading...</div>;

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-md-6 offset-md-3 border rounded p-4 shadow">
          <h2 className="text-center mb-4">User Profile</h2>
          
          <div className="card">
            <div className="card-body">
              <ul className="list-group list-group-flush">
                <li className="list-group-item">
                  <b>Name:</b> {user.name}
                </li>
                <li className="list-group-item">
                  <b>Email:</b> {user.email}
                </li>
                <li className="list-group-item">
                  <b>Role:</b> <span className="badge bg-primary">{user.role}</span>
                </li>
                <li className="list-group-item">
                  <b>Progress:</b> {user.progress || 0}%
                </li>
                <li className="list-group-item">
                  <b>Classroom ID:</b> {user.classroom ? user.classroom.id : "Not Assigned"}
                </li>
              </ul>
            </div>
          </div>

          <div className="d-flex justify-content-between mt-4">
            <Link className="btn btn-outline-primary" to="/">
              Back to Home
            </Link>
            <button 
              className="btn btn-danger" 
              onClick={deleteAccount}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}