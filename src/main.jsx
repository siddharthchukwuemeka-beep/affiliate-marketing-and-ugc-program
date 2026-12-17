import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';
import './experience.css';
import './brands.css';
import './brand-page.css';
import './home-content.css';
import './affiliate-page.css';
import './creator-page.css';
import './about-page.css';
import './how-it-works.css';
import './dashboard.css';
import './northstar-dashboard.css';
import './northstar-admin.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></BrowserRouter></React.StrictMode>,
);
