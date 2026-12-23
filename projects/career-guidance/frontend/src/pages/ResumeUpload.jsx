
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaCloudUploadAlt, FaFileAlt, FaTimes } from 'react-icons/fa'
import Sidebar from '../components/Sidebar.jsx'
import { uploadResume } from '../services/api.js'
import './ResumeUpload.css'

function ResumeUpload() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const allowedTypes = ['application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

  const validateAndSetFile = (file) => {
    if (!file) return
    if (!allowedTypes.includes(file.type)) {
      setError('Only PDF or Word documents are allowed.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB.')
      return
    }
    setError('')
    setSelectedFile(file)
  }

  const handleFileChange = (e) => {
    validateAndSetFile(e.target.files[0])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    validateAndSetFile(e.dataTransfer.files[0])
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a resume file first.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const uploadFormData = new FormData()
      uploadFormData.append('resume', selectedFile)

      const response = await uploadResume(uploadFormData).catch(() => null)

      // The Resume Analyzer Agent will return parsed resume insights here
      // once the backend is connected.
      navigate('/results?type=resume-analysis', {
        state: {
          fileName: selectedFile.name,
          result: response ? response.data : null,
        },
      })
    } catch (err) {
      setError('Resume upload failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="resume-upload-page">
      <Sidebar />

      <div className="resume-upload-content">
        <h1 className="page-heading">Resume Upload</h1>
        <p className="page-subheading">
          Upload your resume in PDF or Word format for AI-powered analysis and feedback.
        </p>

        <div className="card resume-upload-card">
          <div
            className={isDragging ? 'dropzone dropzone-active' : 'dropzone'}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current.click()}
          >
            <FaCloudUploadAlt className="dropzone-icon" />
            <p className="dropzone-text">
              Drag & drop your resume here, or <span>browse</span>
            </p>
            <p className="dropzone-hint">Supported formats: PDF, DOC, DOCX (Max 5MB)</p>

            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              hidden
            />
          </div>

          {selectedFile && (
            <div className="selected-file">
              <div className="selected-file-info">
                <FaFileAlt className="selected-file-icon" />
                <span>{selectedFile.name}</span>
              </div>
              <button className="remove-file-btn" onClick={handleRemoveFile} aria-label="Remove file">
                <FaTimes />
              </button>
            </div>
          )}

          {error && <p className="resume-upload-error">{error}</p>}

          <button
            className="btn btn-primary resume-upload-btn"
            onClick={handleUpload}
            disabled={loading}
          >
            {loading ? 'Analyzing Resume...' : 'Analyze Resume'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ResumeUpload