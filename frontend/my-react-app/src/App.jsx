import React from 'react'
import LandingPage from './componets/Pages/LandingPage'
import './App.css'
import {Routes, Route} from 'react-router-dom'

const App = () => {
  return (
    <div>
      <Routes>
        <Route path='/' element={<LandingPage />} />
      </Routes>
      
    </div>
   
  )
}

export default App
