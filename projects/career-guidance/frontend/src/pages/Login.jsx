
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaBrain } from 'react-icons/fa'
import { loginUser } from '../services/api.js'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const [isRegisterMode, setIsRegisterMode] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // NOTE: Backend not connected yet. This calls the FastAPI endpoint
      // once it becomes available. For now, a mock token is used so the
      // frontend flow can be demonstrated end-to-end.
      const response = await loginUser({
        email: formData.email,
        password: formData.password,
      }).catch(() => null)

      if (response && response.data && response.data.token) {
        localStorage.setItem('authToken', response.data.token)
      } else {
        // Fallback mock token until backend is connected
        localStorage.setItem('authToken', 'mock-token-for-frontend-demo')
      }

      navigate('/dashboard')
    } catch (err) {
      setError('Login failed. Please check your credentials and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card card">
        <div className="login-header">
          <FaBrain className="login-logo-icon" />
          <h1 className="login-title">
            {isRegisterMode ? 'Create Your Account' : 'Welcome Back'}
          </h1>
          <p className="login-subtitle">
            {isRegisterMode
              ? 'Sign up to get personalized AI career guidance'
              : 'Log in to continue your career journey'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="btn btn-primary login-submit-btn" disabled={loading}>
            {loading ? 'Please wait...' : isRegisterMode ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <p className="login-toggle-text">
          {isRegisterMode ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            className="login-toggle-btn"
            onClick={() => setIsRegisterMode(!isRegisterMode)}
          >
            {isRegisterMode ? 'Login' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Login