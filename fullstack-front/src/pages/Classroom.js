import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Classroom() {
  const [students, setStudents] = useState([]);
  const [classroom, setClassroom] = useState(null);
  const [newClassName, setNewClassName] = useState("");
  const [newClassId, setNewClassId] = useState("");
  const [newGrade, setNewGrade] = useState(1);
  const [currentUser, setCurrentUser] = useState(null);
  
  const navigate = useNavigate();
  const email = localStorage.getItem("userEmail");

  //loads user data once page is loaded
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const result = await axios.get("http://localhost:8080/users");
      const user = result.data.find(u => u.email === email);
      setCurrentUser(user);
      
      if (user && user.classroom) {
        setClassroom(user.classroom);
        const onlyStudents = result.data.filter(
          u => u.role === "STUDENT" && u.classroom?.id === user.classroom.id
        );
        setStudents(onlyStudents);
      }
    } catch (error) {
      console.error("Error loading data", error);
    }
  };

  const createClassroom = async (e) => {
    e.preventDefault();

    //caps grade from 1-6
    if (newGrade < 1 || newGrade > 6) {
      alert("Grade must be between 1 and 6.");
      return;
    }

    //sets classroom details
    try {
      const res = await axios.post("http://localhost:8080/classroom", {
        id: newClassId,
        name: newClassName,
        grade: newGrade
      });

      await axios.put(`http://localhost:8080/user/update-classroom?email=${email}&classroomId=${res.data.id}`);
      window.location.reload();
    } catch (error) {
      alert(error.response?.data || "Error creating classroom.");
    }
  };

  //classroom deletion
  const deleteClassroom = async () => {
    //confirmation prompt
    if (window.confirm("Are you sure? This will remove all students from this class.")) {
      try {
        await axios.delete(`http://localhost:8080/classroom/${classroom.id}`);
        window.location.reload();
      } catch (error) {
        alert("Could not delete classroom.");
      }
    }
  };

  //if no classroom, show create classroom page. Bypasses if classroom for trexher exists
  if (!classroom) {
    return (
      <div className="container mt-5">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="card shadow p-4 text-center border-0">
              <h2 className="mb-4 fw-bold text-secondary">Create Your Classroom</h2>
              <form onSubmit={createClassroom}>
                <div className="mb-3">
                  <input
                    type="number"
                    className="form-control form-control-lg text-center mb-3"
                    placeholder="Classroom ID"
                    value={newClassId}
                    onChange={(e) => setNewClassId(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="form-control form-control-lg text-center mb-3"
                    placeholder="Classroom Name"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    required
                  />
                  <div className="input-group mb-3">
                    <span className="input-group-text">Grade Level</span>
                    <input
                      type="number"
                      className="form-control form-control-lg text-center"
                      min="1"
                      max="6"
                      value={newGrade}
                      onChange={(e) => setNewGrade(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-lg w-100">
                  Create Classroom
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  //after classroom is created, show classroom details and students
  return (
    <div className="container mt-5">
      <div className="card shadow p-4 border-0">
        <div className="d-flex justify-content-between align-items-start mb-4 border-bottom pb-3">
          <div>
            <h2 className="text-primary fw-bold mb-0">
              {classroom.name} <span className="badge bg-info ms-2">Grade {classroom.grade}</span>
            </h2>
            <div className="mt-2">
              <span className="badge bg-dark p-2 me-2">Code: {classroom.id}</span>
              <button 
                className="btn btn-outline-danger btn-sm"
                onClick={deleteClassroom}
              >
                Delete Class
              </button>
            </div>
          </div>
          <div className="text-end">
            <p className="text-muted small mb-0">Teacher</p>
            <strong>{email}</strong>
          </div>
        </div>
        
        <div className="table-responsive">
          <table className="table table-hover border">
            <thead className="table-dark">
              <tr>
                <th scope="col" className="ps-3">#</th>
                <th scope="col">Student Name</th>
                <th scope="col">Email</th>
                <th scope="col">Level</th>
                <th scope="col" style={{ width: '30%' }}>Progress to Next Level</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr 
                  key={index} 
                  style={{ cursor: "pointer" }}
                >
                  <th scope="row" className="ps-3">{index + 1}</th>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td><span className="badge bg-primary">Lvl {student.level || 1}</span></td>
                  <td>
                    <div className="progress" style={{ height: "20px" }}>
                      <div 
                        className="progress-bar bg-success" 
                        role="progressbar"
                        style={{ width: `${((student.totalCorrect % 25) / 25) * 100 || 0}%` }}
                      >
                        {student.totalCorrect % 25} / 25
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}