import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { professorAPI } from "../../services/api";
import "./StudentDashboard.scss";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [professor, setProfessor] = useState(null);
  const [allProfessors, setAllProfessors] = useState([]);
  const [classmates, setClassmates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch all professors
      const allProfessorsRes = await professorAPI.getAll();
      setAllProfessors(allProfessorsRes.data); // Stores the response in allProfessors state

      // Fetch current student's professor details and classmates
      if (user.professorId) {
        const professorRes = await professorAPI.getStudents(user.professorId);
        setProfessor({
          id: professorRes.data.id,
          fullName: professorRes.data.fullName,
          email: professorRes.data.email,
        });

        // Filter out the current student from classmates
        const allStudents = professorRes.data.students || [];
        const classmatesOnly = allStudents.filter(
          (student) => student.id !== user.id
        );
        setClassmates(classmatesOnly);
      }
    } catch (err) {
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.professorId, user.id]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="student-dashboard">
      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-section">
        <h2>My Professor</h2>
        {professor ? (
          <div className="professor-card">
            <div className="professor-info">
              <h3>{professor.fullName}</h3>
              <p>{professor.email}</p>
              <span className="role-badge">Professor</span>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <p>No professor assigned yet.</p>
          </div>
        )}
      </div>

      <div className="dashboard-section">
        <h2>All Professors ({allProfessors.length})</h2>
        {allProfessors.length === 0 ? (
          <div className="empty-state">
            <p>No professors available.</p>
          </div>
        ) : (
          <div className="professors-grid">
            {allProfessors.map((prof) => (
              <div
                key={prof.id}
                className={`professor-card ${
                  prof.id === user.professorId ? "my-professor" : ""
                }`}
              >
                <div className="professor-info">
                  <h4>{prof.fullName}</h4>
                  <p>{prof.email}</p>
                  <span className="role-badge">{prof.role}</span>
                  {prof.id === user.professorId && (
                    <span className="allotted-badge">My Professor</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-section">
        <h2>My Classmates ({classmates.length})</h2>
        {classmates.length === 0 ? (
          <div className="empty-state">
            <p>No other students under the same professor.</p>
          </div>
        ) : (
          <div className="classmates-grid">
            {classmates.map((classmate) => (
              <div key={classmate.id} className="classmate-card">
                <div className="classmate-info">
                  <h4>{classmate.fullName}</h4>
                  <p>{classmate.email}</p>
                  <span className="role-badge">{classmate.role}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-section">
        <h2>My Information</h2>
        <div className="user-info-card">
          <div className="info-row">
            <span className="info-label">Name :</span>
            <span className="info-value">{user.fullName}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Email :</span>
            <span className="info-value">{user.email}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Role :</span>
            <span className="info-value">{user.role}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Student ID :</span>
            <span className="info-value">{user.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
