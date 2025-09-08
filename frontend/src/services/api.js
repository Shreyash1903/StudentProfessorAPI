import axios from "axios";

const API_BASE_URL = "https://localhost:7116/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 second timeout
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
      console.error(
        "Cannot connect to backend server. Make sure the ASP.NET Core API is running on https://localhost:7116"
      );
      error.message =
        "Cannot connect to server. Please ensure the backend API is running.";
    } else if (error.response) {
      // Server responded with error status
      console.error(
        "Server error:",
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      // Request was made but no response received
      console.error("No response from server:", error.request);
      error.message =
        "No response from server. Please check your internet connection.";
    }
    return Promise.reject(error);
  }
);

// Auth API Endpoints Grouped by Resource
export const authAPI = {
  login: (credentials) => api.post("/Auth/login", credentials),
  register: (userData) => api.post("/Auth/register", userData),
};

// Professor API
export const professorAPI = {
  getAll: () => api.get("/Professor"),
  getStudents: (id) => api.get(`/Professor/${id}/students`),
  create: (professorData) => api.post("/Professor", professorData),
  delete: (id) => api.delete(`/Professor/${id}`),

  // Admin endpoints
  getDashboardStats: () => api.get("/Professor/admin/dashboard-stats"),
  getAllUsers: () => api.get("/Professor/admin/all-users"),
};

// Student API
export const studentAPI = {
  getAll: () => api.get("/Student"),
  create: (studentData) => api.post("/Student", studentData),
  delete: (id) => api.delete(`/Student/${id}`),
  transfer: (studentId, newProfessorId) =>
    api.put(
      `/Student/transfer?studentId=${studentId}&newProfessorId=${newProfessorId}`
    ),
};

// Admin API - Uses existing Professor and Student APIs
export const adminAPI = {
  getDashboardStats: () => professorAPI.getDashboardStats(),
  getAllUsers: () => professorAPI.getAllUsers(),

  // Professor management
  createProfessor: (professorData) => professorAPI.create(professorData),
  deleteProfessor: (id) => professorAPI.delete(id),
  getProfessorDetails: (id) => professorAPI.getStudents(id),

  // Student management
  createStudent: (studentData) => studentAPI.create(studentData),
  deleteStudent: (id) => studentAPI.delete(id),
  transferStudent: (studentId, newProfessorId) =>
    studentAPI.transfer(studentId, newProfessorId),
};

export default api;
