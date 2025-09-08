import React, { useState } from "react";
import { studentAPI } from "../../services/api";
import "./TransferStudentModal.scss";

const TransferStudentModal = ({
  student,
  professors,
  currentProfessorId,
  onClose,
  onSuccess,
}) => {
  const [selectedProfessorId, setSelectedProfessorId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filter out current professor from the list
  const availableProfessors = professors.filter(
    (prof) => prof.id !== currentProfessorId
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProfessorId) {
      setError("Please select a professor");
      return;
    }

    setLoading(true);
    setError("");
 
    // Transfer student to selected professor
    try {
      await studentAPI.transfer(student.id, parseInt(selectedProfessorId));
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            err.message ||
            "Failed to transfer student";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transfer-student-modal">
      <div className="modal-overlay">
        <div className="modal">
          <div className="modal-header">
            <h3>Transfer Student</h3>
            <button className="close-btn" onClick={onClose}>
              &times;
            </button>
          </div>

          <div className="modal-content">
            <p>
              Transfer <strong>{student.fullName}</strong> to another professor :
            </p>

            <form onSubmit={handleSubmit} className="modal-form">
              {error && <div className="error-message">{error}</div>}

              <div className="form-group">
                <label htmlFor="professorSelect">Select Professor</label>
                <select
                  id="professorSelect"
                  value={selectedProfessorId}
                  onChange={(e) => setSelectedProfessorId(e.target.value)}
                  className="form-select"
                >
                  <option value="">Choose a professor...</option>
                  {availableProfessors.map((professor) => (
                    <option key={professor.id} value={professor.id}>
                      {professor.fullName} ({professor.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !selectedProfessorId}
                  className="btn btn-primary"
                >
                  {loading ? "Transferring..." : "Transfer Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferStudentModal;
