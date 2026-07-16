import './App.css';
import "../node_modules/bootstrap/dist/css/bootstrap.min.css";
import Navbar from './layout/Navbar';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Home from './pages/Home';
import Classroom from './pages/Classroom';
import Login from './pages/Login';
import Registration from './pages/Registration';
import Profile from './pages/Profile';
import Question from './pages/Question';

import WholeNumbers from './Modules/WholeNumber';
import Addition from './Modules/Addition';
import Subtraction from './Modules/Subtraction';
import Multiplication from './Modules/Multiplication';

import Error404 from './pages/Error404';

function App() {
  const userRole = localStorage.getItem("userRole");
  const isAuthenticated = !!localStorage.getItem("userEmail");

  return (
    <div className="App">
      <Router>
        <Navbar />
        <Routes>
          <Route 
            path="/" 
            element={
              !isAuthenticated ? (
                <Navigate to="/login" />
              ) : userRole === "TEACHER" ? (
                <Classroom />
              ) : (
                <Home />
              )
            } 
          />
          <Route exact path="/login" element={<Login />} />
          <Route exact path="/register" element={<Registration />} />
          <Route exact path="/profile/:email" element={<Profile />} />
          <Route exact path="/questions" element={<Question />} />
          <Route path="/wholenumbers" element={<WholeNumbers />} />
          <Route path="/addition" element={<Addition />} />
          <Route path="/subtraction" element={<Subtraction />} />
          <Route path="/multiplication" element={<Multiplication />} />
          <Route path="/classroom" element={<Classroom />} />

          <Route path="*" element={<Error404 />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;