
import { Link, useLocation } from 'react-router-dom'
import {
  FaTachometerAlt,
  FaCompass,
  FaFileUpload,
  FaChartBar,
  FaRoute,
  FaBriefcase,
  FaComments,
} from 'react-icons/fa'
import './Sidebar.css'

const sidebarItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <FaTachometerAlt /> },
  { label: 'Career Guidance', path: '/career-guidance', icon: <FaCompass /> },
  { label: 'Resume Upload', path: '/resume-upload', icon: <FaFileUpload /> },
  { label: 'Skill Gap Analysis', path: '/results?type=skill-gap', icon: <FaChartBar /> },
  { label: 'Learning Roadmap', path: '/results?type=roadmap', icon: <FaRoute /> },
  { label: 'Job Recommendations', path: '/results?type=jobs', icon: <FaBriefcase /> },
  { label: 'AI Career Chat', path: '/results?type=chat', icon: <FaComments /> },
]

function Sidebar() {
  const location = useLocation()

  return (
    <aside className="sidebar">
      <ul className="sidebar-list">
        {sidebarItems.map((item) => (
          <li key={item.label}>
            <Link
              to={item.path}
              className={
                location.pathname + location.search === item.path
                  ? 'sidebar-link active'
                  : 'sidebar-link'
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default Sidebar