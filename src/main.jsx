// src/main.jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CafeOrderView from './Components/Cafeviewpage';


const root = createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Correct usage of imported component */}
        <Route path="/CafeOrderView" element={<CafeOrderView />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
