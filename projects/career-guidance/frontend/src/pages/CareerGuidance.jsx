
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import { submitCareerGuidanceForm } from '../services/api.js'
import './CareerGuidance.css'

const initialFormState = {
  education: '',
  fieldOfStudy: '',
  interests: '',
  skills: '',
  preferredIndustry: '',
  careerGoal: '',
}

function CareerGuidance() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState(initialFormState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await submitCareerGuidanceForm(formData).catch(() => null)

      // Pass form data / results to the Results page via navigation state.
      // Once the backend is connected, response.data will contain the
      // AI-generated recommendations from the Career Recommendation Agent.
      navigate('/results?type=career-guidance', {
        state: {
          formData,
          result: response ? response.data : null,
        },
      })
    } catch (err) {
      setError('Something went wrong while submitting the form. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="career-guidance-page">
      <Sidebar />

      <div className="career-guidance-content">
        <h1 className="page-heading">Career Guidance</h1>
        <p className="page-subheading">
          Fill in your details below and let our AI agents recommend the best career paths for you.
        </p>

        <form className="career-form card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="education">Highest Education Level</label>
            <select
              id="education"
              name="education"
              value={formData.education}
              onChange={handleChange}
              required
            >
              <option value="">Select education level</option>
              <option value="high-school">High School</option>
              <option value="diploma">Diploma</option>
              <option value="bachelors">Bachelor's Degree</option>
              <option value="masters">Master's Degree</option>
              <option value="phd">PhD</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="fieldOfStudy">Field of Study</label>
            <input
              type="text"
              id="fieldOfStudy"
              name="fieldOfStudy"
              placeholder="e.g. Computer Science, Mechanical Engineering"
              value={formData.fieldOfStudy}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="interests">Interests</label>
            <textarea
              id="interests"
              name="interests"
              rows="3"
              placeholder="e.g. Artificial Intelligence, Web Development, Data Science"
              value={formData.interests}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="skills">Current Skills</label>
            <textarea
              id="skills"
              name="skills"
              rows="3"
              placeholder="e.g. Python, React, SQL, Communication"
              value={formData.skills}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="preferredIndustry">Preferred Industry</label>
            <input
              type="text"
              id="preferredIndustry"
              name="preferredIndustry"
              placeholder="e.g. IT, Finance, Healthcare"
              value={formData.preferredIndustry}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="careerGoal">Career Goal</label>
            <input
              type="text"
              id="careerGoal"
              name="careerGoal"
              placeholder="e.g. Become a Data Scientist within 2 years"
              value={formData.careerGoal}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="career-form-error">{error}</p>}

          <button type="submit" className="btn btn-primary career-submit-btn" disabled={loading}>
            {loading ? 'Analyzing...' : 'Get Career Recommendations'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CareerGuidance