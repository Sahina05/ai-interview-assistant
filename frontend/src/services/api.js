import axios from "axios";

const API = axios.create({
    baseURL: "http://127.0.0.1:8000",
    timeout: 120000
});

// Extract resume
export const extractResume = async (file) => {
    const formData = new FormData();

    formData.append("file", file);

    const response = await API.post(
        "/api/resume/extract",
        formData
    );

    return response.data;
};

// Analyze resume
export const analyzeResume = async (data) => {
    const response = await API.post(
        "/api/resume/analyze",
        data
    );

    return response.data;
};

// Generate personalized questions
export const generateQuestions = async (data) => {
    const response = await API.post(
        "/api/interview/generate",
        data
    );

    return response.data;
};

// Evaluate candidate answer
export const evaluateAnswer = async (data) => {
    const response = await API.post(
        "/api/interview/evaluate",
        data
    );

    return response.data;
};