import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Registration() {
  let navigate = useNavigate();

  //sets user data is state
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "STUDENT",
    classroomId: ""
  });

  //destructure user data for easy access
  const { name, email, password, role, classroomId } = user;

  const onInputChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  //function to handle registration form submission
  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name,
        email,
        password,
        role,
        classroom: (role === "STUDENT") 
          ? { id: parseInt(classroomId) } 
          : null
      };

      await axios.post("http://localhost:8080/user", payload);
      navigate("/login");
    } catch (error) {
      alert("Registration Failed!");
    }
  };

  return (
    <div className='container'>
      <div className='row mt-5'>
        <div className="col-md-6 offset-md-3 border rounded p-4 shadow">
          <h2 className="text-center m-4">Register</h2>
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input type="text" className="form-control" name="name" value={name} onChange={onInputChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" name="email" value={email} onChange={onInputChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" name="password" value={password} onChange={onInputChange} required />
            </div>
            
            <div className="mb-3">
              <label className="form-label">Role</label>
              <select className="form-select" name="role" value={role} onChange={onInputChange}>
                <option value="STUDENT">Student</option>
                <option value="TEACHER">Teacher</option>
              </select>
            </div>

            {role === "STUDENT" && (
              <div className="mb-3">
                <label className="form-label">Classroom ID</label>
                <input
                  type="number"
                  className="form-control"
                  name="classroomId" // Matches the state variable
                  value={classroomId}
                  onChange={onInputChange}
                  required
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary w-100">Register</button>
          </form>
        </div>
      </div>
    </div>
  );
}