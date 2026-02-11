import React from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';

import VCardLandingPage from './component/VCardLandingPage';
import LoginPage from './component/LoginPage';
import Register from './component/Register';

function App() {
  return (
    <Routes>
      <Route path="/" element={<VCardLandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<Register/>} />
    </Routes>
  );
}

export default App;
