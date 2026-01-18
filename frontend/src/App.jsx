  import { useState } from 'react'

  import Login from './pages/Login.jsx'
  import Dashboard from './pages/Dashboard.jsx'
  import { Routes, Route, Navigate } from 'react-router-dom';
  function App() {
    const [count, setCount] = useState(0)

    return (
      <>
      <Routes>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />

    </Routes>
      </>
    )
  }

  export default App
