
import axios from 'axios'

// Base URL for the FastAPI backend.
// Update this value in a .env file as VITE_API_BASE_URL when the backend is deployed.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach auth token automatically if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Global response error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error('API Error:', error.response.status, error.response.data)
    } else {
      console.error('Network Error:', error.message)
    }
    return Promise.reject(error)
  }
)

/* ---------------- Auth ---------------- */
export const loginUser = (credentials) => api.post('/auth/login', credentials)
export const registerUser = (userData) => api.post('/auth/register', userData)

/* ---------------- Profile Agent ---------------- */
export const getUserProfile = () => api.get('/profile')
export const updateUserProfile = (profileData) => api.put('/profile', profileData)

/* ---------------- Career Recommendation Agent ---------------- */
export const submitCareerGuidanceForm = (formData) =>
  api.post('/career/recommend', formData)

/* ---------------- Resume Analyzer Agent ---------------- */
export const uploadResume = (fileFormData) =>
  api.post('/resume/analyze', fileFormData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

/* ---------------- Skill Gap Agent ---------------- */
export const getSkillGapAnalysis = (targetRole) =>
  api.post('/skills/gap-analysis', { targetRole })

/* ---------------- Learning Roadmap Agent ---------------- */
export const getLearningRoadmap = (targetRole) =>
  api.post('/roadmap/generate', { targetRole })

/* ---------------- Job Recommendation Agent ---------------- */
export const getJobRecommendations = () => api.get('/jobs/recommendations')

/* ---------------- Interview Preparation Agent ---------------- */
export const getInterviewPrep = (targetRole) =>
  api.post('/interview/prepare', { targetRole })

/* ---------------- AI Career Chat ---------------- */
export const sendChatMessage = (message, history) =>
  api.post('/chat', { message, history })

export default api