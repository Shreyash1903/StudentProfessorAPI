import React, { useState } from "react";
import { authAPI, professorAPI } from "../services/api";
import "./ApiTest.scss";

const ApiTest = () => {
  const [testResults, setTestResults] = useState([]);
  const [testing, setTesting] = useState(false);

  const runTests = async () => {
    setTesting(true);
    const results = [];

    // Test 1: Basic connectivity
    try {
      await professorAPI.getAll();
      results.push({
        test: "Backend Connectivity",
        status: "SUCCESS",
        message: "Backend is reachable",
      });
    } catch (error) {
      results.push({
        test: "Backend Connectivity",
        status: "FAILED",
        message: error.message || "Cannot reach backend",
      });
    }

    // Test 2: Login with test credentials
    try {
      await authAPI.login({ email: "test@test.com", password: "test123" });
      results.push({
        test: "Login Test",
        status: "SUCCESS",
        message: "Login successful",
      });
    } catch (error) {
      if (error.response?.status === 401) {
        results.push({
          test: "Login Test",
          status: "SUCCESS",
          message: "Login endpoint working (invalid credentials expected)",
        });
      } else {
        results.push({
          test: "Login Test",
          status: "FAILED",
          message: error.message || "Login endpoint not working",
        });
      }
    }

    setTestResults(results);
    setTesting(false);
  };

  return (
    <div className="api-test">
      <h3 className="api-test__title">API Connection Test</h3>
      <button
        onClick={runTests}
        disabled={testing}
        className="api-test__test-button"
      >
        {testing ? "Testing..." : "Run API Tests"}
      </button>

      {testResults.length > 0 && (
        <div className="api-test__results">
          <h4 className="api-test__results-title">Test Results:</h4>
          {testResults.map((result, index) => (
            <div
              key={index}
              className={`api-test__result-item ${
                result.status === "SUCCESS"
                  ? "api-test__result-item--success"
                  : "api-test__result-item--failed"
              }`}
            >
              <div className="result-test-name">{result.test}:</div>
              <span className="result-status">{result.status}</span>
              <div className="result-message">{result.message}</div>
            </div>
          ))}
        </div>
      )}

      <div className="api-test__troubleshooting">
        <h4 className="api-test__troubleshooting-title">
          Troubleshooting Steps :
        </h4>
        <ol>
          <li>
            Make sure your ASP.NET Core API is running on{" "}
            <code>https://localhost:7116</code>
          </li>
          <li>Check if CORS is properly configured in the backend</li>
          <li>Verify the backend is accepting HTTPS requests</li>
          <li>Try registering a user first before logging in</li>
        </ol>
      </div>
    </div>
  );
};

export default ApiTest;
