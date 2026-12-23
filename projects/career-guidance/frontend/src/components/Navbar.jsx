
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { FaBrain, FaSignOutAlt } from 'react-icons/fa'
import './Navbar.css'

function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthenticated = !!localStorage.getItem('authToken')

  const handleLogout = () => {
    localStorage.removeItem('authToken')
    navigate('/login')
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        <FaBrain className="navbar-logo-icon" />
        <span>AI Career Guidance</span>
      </Link>

      <nav className="navbar-links">
        <Link
          to="/"
          className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}
        >
          Home
        </Link>

        {isAuthenticated && (
          <Link
            to="/dashboard"
            className={
              location.pathname === '/dashboard' ? 'nav-link active' : 'nav-link'
            }
          >
            Dashboard
          </Link>
        )}

        {isAuthenticated ? (
          <button className="nav-logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        ) : (
          <Link to="/login" className="nav-login-btn">
            Login
          </Link>
        )}
      </nav>
    </header>
  )
}

export default Navbar