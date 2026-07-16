import React from 'react'
import { Link, useNavigate } from 'react-router-dom'

//Navigation bar for the app, shows on all pages. Displays different options based on if statement
export default function Navbar() {
  let navigate = useNavigate();
  const loggedInUserEmail = localStorage.getItem("userEmail");

  //goes to profile page of the logged in user, if no user is logged in, prompts them to login and redirects to login page
  const goToProfile = () => {
    if (loggedInUserEmail) {
      navigate(`/profile/${loggedInUserEmail}`);
    } else {
      alert("Please login first!");
      navigate("/login");
    }
  }

  //removes user info from local storage and redirects to login page
  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    navigate("/login");
  }

  //is what the user sees on the navbar, changes based on if they are logged in or not. If not logged in, shows login and register buttons. If logged in, shows profile and logout buttons
  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">
            Mathroom
          </Link>

          <div className="d-flex">
            {!loggedInUserEmail ? ( //if statement, if user is NOT logged in then show this
              <>
                <Link className="btn btn-outline-light me-2" to="/register">
                  Register
                </Link>
                <Link className="btn btn-light me-2" to="/login">
                  Login
                </Link>
              </>
            ) : ( //else show this
              <>
                <button className="btn btn-info me-2" onClick={goToProfile}>
                  Profile
                </button>
                <button className="btn btn-danger" onClick={handleLogout}>
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </div>
  )
}