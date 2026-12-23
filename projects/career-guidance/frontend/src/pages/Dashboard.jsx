
import { useNavigate } from 'react-router-dom'
import {
  FaCompass,
  FaFileUpload,
  FaChartBar,
  FaRoute,
  FaBriefcase,
  FaComments,
} from 'react-icons/fa'
import Sidebar from '../components/Sidebar.jsx'
import './Dashboard.css'

const dashboardCards = [
  {
    title: 'Career Guidance',
    description: 'Answer a few questions and get AI-recommended career paths.',
    icon: <FaCompass />,
    path: '/career-guidance',
  },
  {
    title: 'Resume Upload',
    description: 'Upload your resume for instant AI analysis and scoring.',
    icon: <FaFileUpload />,
    path: '/resume-upload',
  },
  {
    title: 'Skill Gap Analysis',
    description: 'See which skills you need to develop for your target role.',
    icon: <FaChartBar />,
    path: '/results?type=skill-gap',
  },
  {
    title: 'Learning Roadmap',
    description: 'Get a personalized, step-by-step learning roadmap.',
    icon: <FaRoute />,
    path: '/results?type=roadmap',
  },
  {
    title: 'Job Recommendations',
    description: 'Discover jobs that match your skills and career goals.',
    icon: <FaBriefcase />,
    path: '/results?type=jobs',
  },
  {
    title: 'AI Career Chat',
    description: 'Chat live with your AI career assistant for quick advice.',
    icon: <FaComments />,
    path: '/results?type=chat',
  },
]

function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="dashboard-page">
      <Sidebar />

      <div className="dashboard-content">
        <h1 className="page-heading">Dashboard</h1>
        <p className="page-subheading">
          Choose an AI-powered service below to continue your career journey.
        </p>

        <div className="dashboard-grid">
          {dashboardCards.map((cardItem) => (
            <div
              className="dashboard-card card"
              key={cardItem.title}
              onClick={() => navigate(cardItem.path)}
              role="button"
              tabIndex={0}
            >
              <div className="dashboard-card-icon">{cardItem.icon}</div>
              <h3 className="dashboard-card-title">{cardItem.title}</h3>
              <p className="dashboard-card-description">{cardItem.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard