
import { useLocation, Link } from 'react-router-dom'
import { useMemo } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import './Results.css'

const typeLabels = {
  'career-guidance': 'Career Guidance Results',
  'resume-analysis': 'Resume Analysis Results',
  'skill-gap': 'Skill Gap Analysis',
  roadmap: 'Learning Roadmap',
  jobs: 'Job Recommendations',
  chat: 'AI Career Chat',
}

function useQuery() {
  const { search } = useLocation()
  return useMemo(() => new URLSearchParams(search), [search])
}

function Results() {
  const query = useQuery()
  const location = useLocation()
  const type = query.get('type') || 'career-guidance'
  const result = location.state?.result

  return (
    <div className="results-page">
      <Sidebar />

      <div className="results-content">
        <h1 className="page-heading">{typeLabels[type] || 'Results'}</h1>
        <p className="page-subheading">
          AI-generated results will appear here once the backend agents are connected.
        </p>

        <div className="card results-card">
          {result ? (
            <pre className="results-raw-data">{JSON.stringify(result, null, 2)}</pre>
          ) : (
            <div className="results-placeholder">
              <p>
                No data received yet. This page is ready to display responses from the{' '}
                <strong>{typeLabels[type]}</strong> AI agent once the FastAPI backend is connected.
              </p>
              <Link to="/dashboard" className="btn btn-secondary">
                Back to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Results