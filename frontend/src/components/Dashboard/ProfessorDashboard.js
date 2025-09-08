import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { professorAPI, studentAPI } from "../../services/api";
import CreateStudentModal from "../Modals/CreateStudentModal";
import TransferStudentModal from "../Modals/TransferStudentModal";
import "./ProfessorDashboard.scss";

const ProfessorDashboard = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [professors, setProfessors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch two things at the same time:
      const [myStudentsRes, professorsRes] = await Promise.all([
        professorAPI.getStudents(user.id), // Fetches all students assigned to the currently logged-in professor
        professorAPI.getAll(), // Fetches all professors from the backend.
      ]);

      setStudents(myStudentsRes.data.students || []);
      setProfessors(professorsRes.data);
    } catch (err) {
      console.error("Error fetching data :", err);
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.id]);

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm("Are you sure you want to delete this student ?")) {
      try {
        await studentAPI.delete(studentId); // Deletes a specific student by ID from the backend.
        fetchData(); // Refresh data after deletion
      } catch (err) {
        setError("Failed to delete student");
      }
    }
  };

  const handleTransferStudent = (student) => {
    setSelectedStudent(student);
    setShowTransferModal(true);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="professor-dashboard">
      <div className="dashboard-section">
        <div className="section-header">
          <h2>My Students ({students.length})</h2>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            Add New Student
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {students.length === 0 ? (
          <div className="empty-state">
            <p>You don't have any students assigned yet.</p>
          </div>
        ) : (
          <div className="students-grid">
            {students.map((student) => (
              <div key={student.id} className="student-card">
                <div className="student-info">
                  <h3>{student.fullName}</h3>
                  <p>{student.email}</p>
                  <span className="role-badge">{student.role}</span>
                </div>
                <div className="student-actions">
                  <button
                    className="btn btn-warning btn-sm"
                    onClick={() => handleTransferStudent(student)}
                  >
                    Transfer
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeleteStudent(student.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateStudentModal
          professorId={user.id}
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchData}
        />
      )}

      {showTransferModal && selectedStudent && (
        <TransferStudentModal
          student={selectedStudent}
          professors={professors}
          currentProfessorId={user.id}
          onClose={() => {
            setShowTransferModal(false);
            setSelectedStudent(null);
          }}
          onSuccess={fetchData}
        />
      )}
    </div>
  );
};

export default ProfessorDashboard;
