
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CareerGuidance from './pages/CareerGuidance.jsx'
import ResumeUpload from './pages/ResumeUpload.jsx'
import Results from './pages/Results.jsx'
import './App.css'

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/career-guidance" element={<CareerGuidance />} />
          <Route path="/resume-upload" element={<ResumeUpload />} />
          <Route path="/results" element={<Results />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App