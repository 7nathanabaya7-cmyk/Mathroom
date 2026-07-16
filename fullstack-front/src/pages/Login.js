import React, { useState } from 'react';
import axios from 'axios';

export default function Login() {
  const [user, setUser] = useState({
    email: "",
    password: ""
  });

  const { email, password } = user;

  //function to handle input changes in the login form
  const onInputChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  //function to handle login form submission
  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const result = await axios.get(`http://localhost:8080/login/${email}`);
      const User = result.data;

      if (User.password === password) {
        localStorage.setItem("userEmail", User.email);
        localStorage.setItem("userRole", User.role);
        window.location.href = "/";
      } else {
        alert("Login Failed, Try Again.");
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        alert("User not found with that email!");
      } else {
        alert("An error occurred. Please try again later.");
      }
    }
  };

  return (
    <div className='container'>
      <div className='py-4'>
        <div className="row">
          <div className="col-md-6 offset-md-3 border rounded p-4 mt-2 shadow">
            <h2 className="text-center m-4">Login</h2>
            <form onSubmit={onSubmit}>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your email address"
                  name="email"
                  value={email}
                  onChange={onInputChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Password"
                  name="password"
                  value={password}
                  onChange={onInputChange}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100">
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}