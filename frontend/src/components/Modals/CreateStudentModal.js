import React, { useState } from "react";
import { studentAPI } from "../../services/api";
import "./CreateStudentModal.scss";

const CreateStudentModal = ({
  professorId,
  professors,
  onClose,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    professorId: professorId || "", // Use provided professorId or empty for selection
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Create student with professorId
    try {
      await studentAPI.create({
        ...formData,
        professorId: parseInt(formData.professorId), // Use professorId from form
      });
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            err.message ||
            "Failed to create student";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-student-modal">
      <div className="modal-overlay">
        <div className="modal">
          <div className="modal-header">
            <h3>Add New Student</h3>
            <button className="close-btn" onClick={onClose}>
              &times;
            </button>
          </div>

          <form onSubmit={handleSubmit} className="modal-form">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength="6"
                className="form-input"
              />
            </div>

            {/* Show professor selection if professors array is provided and no fixed professorId */}
            {professors && !professorId && (
              <div className="form-group">
                <label htmlFor="professorId">Assign to Professor</label>
                <select
                  id="professorId"
                  name="professorId"
                  value={formData.professorId}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select a Professor</option>
                  {professors.map((professor) => (
                    <option key={professor.id} value={professor.id}>
                      {professor.fullName}
                    </option>
                  ))}
                </select>
              </div>
            )}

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
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? "Creating..." : "Create Student"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateStudentModal;
