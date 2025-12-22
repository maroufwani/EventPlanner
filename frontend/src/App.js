import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import VendorDashboard from './pages/VendorDashboard';
import Dashboard from './pages/Dashboard';
import EventDetails from './pages/EventDetails';
import GuestList from './pages/GuestList';
import VendorManagement from './pages/VendorManagement';
import BudgetPlanner from './pages/BudgetPlanner';
import Timeline from './pages/Timeline';
import SeatingChart from './pages/SeatingChart';
import Layout from './components/Layout';
import theme from './theme';

import LandingPage from './pages/LandingPage';

// ... imports

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <div className="app-container" style={{ minHeight: '100vh', backgroundColor: theme.palette.background.default }}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Layout>
                      <Dashboard />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/vendor-dashboard"
                element={
                  <PrivateRoute>
                    <Layout>
                      <VendorDashboard />
                    </Layout>
                  </PrivateRoute>
                }
              />
              {/* ... other routes ... */}
              <Route
                path="/events/:id"
                element={
                  <PrivateRoute>
                    <Layout>
                      <EventDetails />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/events/:id/guests"
                element={
                  <PrivateRoute>
                    <Layout>
                      <GuestList />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/events/:id/vendors"
                element={
                  <PrivateRoute>
                    <Layout>
                      <VendorManagement />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/events/:id/budget"
                element={
                  <PrivateRoute>
                    <Layout>
                      <BudgetPlanner />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/events/:id/timeline"
                element={
                  <PrivateRoute>
                    <Layout>
                      <Timeline />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/events/:id/seating"
                element={
                  <PrivateRoute>
                    <Layout>
                      <SeatingChart />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
