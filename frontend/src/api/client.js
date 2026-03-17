import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
  timeout: 45000,
});

const mapApiError = (error) => {
  if (error.code === "ECONNREFUSED" || error.message.includes("Network Error")) {
    return "Backend server not found - run: cd backend && uvicorn main:app";
  }

  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }

  return "Network error - please retry";
};

export const analyzeContract = async (code, filename = "contract.sol") => {
  try {
    const response = await api.post("/api/analyze", { code, filename });
    return response.data;
  } catch (error) {
    throw new Error(mapApiError(error));
  }
};

export const generatePatch = async (code, vulnerabilities) => {
  try {
    const response = await api.post("/api/patch", { code, vulnerabilities });
    return response.data;
  } catch (error) {
    throw new Error(mapApiError(error));
  }
};

export const generateExploit = async (code, vulnerabilities) => {
  try {
    const response = await api.post("/api/exploit", { code, vulnerabilities });
    return response.data;
  } catch (error) {
    throw new Error(mapApiError(error));
  }
};

export const generateBossExplanation = async (vulnerabilities, shareText) => {
  try {
    const response = await api.post("/api/boss-explain", { vulnerabilities, shareText });
    return response.data;
  } catch (error) {
    throw new Error(mapApiError(error));
  }
};
