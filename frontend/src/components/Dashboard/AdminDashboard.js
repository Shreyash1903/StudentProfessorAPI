import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { professorAPI, studentAPI } from "../../services/api";
import CreateProfessorModal from "../Modals/CreateProfessorModal";
import CreateStudentModal from "../Modals/CreateStudentModal";
import TransferStudentModal from "../Modals/TransferStudentModal";
import "./AdminDashboard.scss";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [professors, setProfessors] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedProfessor, setSelectedProfessor] = useState(null);
  const [professorStudents, setProfessorStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateProfessorModal, setShowCreateProfessorModal] =
    useState(false);
  const [showCreateStudentModal, setShowCreateStudentModal] = useState(false);
  const [showTransferStudentModal, setShowTransferStudentModal] =
    useState(false);
  const [studentToTransfer, setStudentToTransfer] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [professorsRes, studentsRes, statsRes] = await Promise.all([
        professorAPI.getAll(),
        studentAPI.getAll(),
        professorAPI.getDashboardStats().catch(() => ({
          data: { totals: { professors: 0, students: 0, totalUsers: 0 } },
        })),
      ]);
      setProfessors(professorsRes.data);
      setStudents(studentsRes.data);
      // You can use statsRes.data for additional statistics if needed
    } catch (err) {
      setError("Failed to load data");
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfessorStudents = async (professorId) => {
    try {
      const response = await professorAPI.getStudents(professorId);
      setProfessorStudents(response.data.students || []);
      setSelectedProfessor(response.data);
    } catch (err) {
      console.error("Error fetching professor students:", err);
      setProfessorStudents([]);
    }
  };

  const handleProfessorClick = (professor) => {
    if (selectedProfessor && selectedProfessor.id === professor.id) {
      setSelectedProfessor(null);
      setProfessorStudents([]);
    } else {
      fetchProfessorStudents(professor.id);
    }
  };

  const handleProfessorCreated = () => {
    setShowCreateProfessorModal(false);
    fetchData(); // Refresh the data
  };

  const handleStudentCreated = () => {
    setShowCreateStudentModal(false);
    fetchData(); // Refresh the data
  };

  const handleStudentTransferred = () => {
    setShowTransferStudentModal(false);
    setStudentToTransfer(null);
    fetchData(); // Refresh the data
    if (selectedProfessor) {
      fetchProfessorStudents(selectedProfessor.id); // Refresh professor's students
    }
  };

  const handleDeleteProfessor = async (professorId, professorName) => {
    if (
      window.confirm(
        `Are you sure you want to delete Professor ${professorName}?`
      )
    ) {
      try {
        await professorAPI.delete(professorId);
        fetchData(); // Refresh the data
        if (selectedProfessor && selectedProfessor.id === professorId) {
          setSelectedProfessor(null);
          setProfessorStudents([]);
        }
      } catch (err) {
        console.error("Error deleting professor:", err);
        alert("Failed to delete professor. They may have assigned students.");
      }
    }
  };

  const handleDeleteStudent = async (studentId, studentName) => {
    if (
      window.confirm(`Are you sure you want to delete Student ${studentName}?`)
    ) {
      try {
        await studentAPI.delete(studentId);
        fetchData(); // Refresh the data
        if (selectedProfessor) {
          fetchProfessorStudents(selectedProfessor.id); // Refresh professor's students
        }
      } catch (err) {
        console.error("Error deleting student:", err);
        alert("Failed to delete student.");
      }
    }
  };

  const handleTransferStudent = (student) => {
    setStudentToTransfer(student);
    setShowTransferStudentModal(true);
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  const renderOverview = () => (
    <div className="overview-section">
      <div className="stats-grid">
        <div className="stat-card professors-stat">
          <div className="stat-icon">👨‍🏫</div>
          <div className="stat-info">
            <h3>{professors.length}</h3>
            <p>Total Professors</p>
          </div>
        </div>
        <div className="stat-card students-stat">
          <div className="stat-icon">👨‍🎓</div>
          <div className="stat-info">
            <h3>{students.length}</h3>
            <p>Total Students</p>
          </div>
        </div>
        <div className="stat-card active-stat">
          <div className="stat-icon">⚡</div>
          <div className="stat-info">
            <h3>{professors.length + students.length}</h3>
            <p>Total Users</p>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button
            className="action-btn primary"
            onClick={() => setShowCreateProfessorModal(true)}
          >
            <span className="btn-icon">➕</span>
            Add New Professor
          </button>
          <button
            className="action-btn primary"
            onClick={() => setShowCreateStudentModal(true)}
          >
            <span className="btn-icon">👨‍🎓</span>
            Add New Student
          </button>
          <button
            className="action-btn secondary"
            onClick={() => setActiveTab("professors")}
          >
            <span className="btn-icon">👥</span>
            Manage Professors
          </button>
          <button
            className="action-btn secondary"
            onClick={() => setActiveTab("students")}
          >
            <span className="btn-icon">🎓</span>
            View All Students
          </button>
        </div>
      </div>
    </div>
  );

  const renderProfessors = () => (
    <div className="professors-section">
      <div className="section-header">
        <h3>All Professors ({professors.length})</h3>
        <button
          className="add-professor-btn"
          onClick={() => setShowCreateProfessorModal(true)}
        >
          <span className="btn-icon">➕</span>
          Add Professor
        </button>
      </div>

      {professors.length === 0 ? (
        <div className="empty-state">
          <p>No professors found.</p>
        </div>
      ) : (
        <div className="professors-grid">
          {professors.map((professor) => (
            <div
              key={professor.id}
              className={`professor-card ${
                selectedProfessor && selectedProfessor.id === professor.id
                  ? "selected"
                  : ""
              }`}
              onClick={() => handleProfessorClick(professor)}
            >
              <div className="professor-info">
                <h4>{professor.fullName}</h4>
                <p>{professor.email}</p>
                <span className="role-badge">{professor.role}</span>
                <div className="student-count">
                  Students:{" "}
                  {
                    students.filter((s) => s.professorId === professor.id)
                      .length
                  }
                </div>
              </div>
              <div className="card-actions">
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteProfessor(professor.id, professor.fullName);
                  }}
                  title="Delete Professor"
                >
                  🗑️
                </button>
                <span className="view-details">
                  {selectedProfessor && selectedProfessor.id === professor.id
                    ? "Hide Details"
                    : "View Students"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProfessor && (
        <div className="professor-details">
          <div className="details-header">
            <h4>Students under {selectedProfessor.fullName}</h4>
            <button
              className="add-student-btn"
              onClick={() => setShowCreateStudentModal(true)}
            >
              <span className="btn-icon">➕</span>
              Add Student
            </button>
          </div>
          {professorStudents.length === 0 ? (
            <div className="empty-state">
              <p>No students assigned to this professor.</p>
            </div>
          ) : (
            <div className="students-grid">
              {professorStudents.map((student) => (
                <div key={student.id} className="student-card">
                  <div className="student-info">
                    <h5>{student.fullName}</h5>
                    <p>{student.email}</p>
                    <span className="role-badge student">{student.role}</span>
                  </div>
                  <div className="student-actions">
                    <button
                      className="transfer-btn"
                      onClick={() => handleTransferStudent(student)}
                      title="Transfer Student"
                    >
                      🔄
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() =>
                        handleDeleteStudent(student.id, student.fullName)
                      }
                      title="Delete Student"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderStudents = () => (
    <div className="students-section">
      <div className="section-header">
        <h3>All Students ({students.length})</h3>
        <button
          className="add-student-btn"
          onClick={() => setShowCreateStudentModal(true)}
        >
          <span className="btn-icon">➕</span>
          Add Student
        </button>
      </div>

      {students.length === 0 ? (
        <div className="empty-state">
          <p>No students found.</p>
        </div>
      ) : (
        <div className="students-grid">
          {students.map((student) => {
            const assignedProfessor = professors.find(
              (p) => p.id === student.professorId
            );
            return (
              <div key={student.id} className="student-card">
                <div className="student-info">
                  <h4>{student.fullName}</h4>
                  <p>{student.email}</p>
                  <span className="role-badge student">{student.role}</span>
                  {assignedProfessor && (
                    <div className="assigned-professor">
                      <span className="professor-label">Professor:</span>
                      <span className="professor-name">
                        {assignedProfessor.fullName}
                      </span>
                    </div>
                  )}
                </div>
                <div className="student-actions">
                  <button
                    className="transfer-btn"
                    onClick={() => handleTransferStudent(student)}
                    title="Transfer Student"
                  >
                    🔄
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleDeleteStudent(student.id, student.fullName)
                    }
                    title="Delete Student"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="admin-dashboard">
      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user?.fullName}</p>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          📊 Overview
        </button>
        <button
          className={`tab-btn ${activeTab === "professors" ? "active" : ""}`}
          onClick={() => setActiveTab("professors")}
        >
          👨‍🏫 Professors
        </button>
        <button
          className={`tab-btn ${activeTab === "students" ? "active" : ""}`}
          onClick={() => setActiveTab("students")}
        >
          👨‍🎓 Students
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === "overview" && renderOverview()}
        {activeTab === "professors" && renderProfessors()}
        {activeTab === "students" && renderStudents()}
      </div>

      {showCreateProfessorModal && (
        <CreateProfessorModal
          onClose={() => setShowCreateProfessorModal(false)}
          onProfessorCreated={handleProfessorCreated}
        />
      )}

      {showCreateStudentModal && (
        <CreateStudentModal
          onClose={() => setShowCreateStudentModal(false)}
          onSuccess={handleStudentCreated}
          professors={professors}
        />
      )}

      {showTransferStudentModal && studentToTransfer && (
        <TransferStudentModal
          onClose={() => {
            setShowTransferStudentModal(false);
            setStudentToTransfer(null);
          }}
          onSuccess={handleStudentTransferred}
          student={studentToTransfer}
          professors={professors}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
