import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import { store } from './store'
import { useAuth } from './hooks/useAuth'

// Components
import Navbar from './components/Navbar'
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute'

// Views
import LoginPage from './views/LoginPage'
import RegisterPage from './views/RegisterPage'
import DashboardPage from './views/DashboardPage'
import EventDetailsPage from './views/EventDetailsPage'
import MyBookingsPage from './views/MyBookingsPage'
import InstructorPage from './views/InstructorPage'
import AdminPage from './views/AdminPage'

// Styles
import './styles/main.scss'

function AppContent() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="app">
      {isAuthenticated && <Navbar />}
      <main className={`main-content ${isAuthenticated ? 'main-content--with-nav' : ''}`}>
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            } 
          />

          {/* Protected Routes - All Users */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/event/:id" 
            element={
              <ProtectedRoute>
                <EventDetailsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-bookings" 
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            } 
          />

          {/* Instructor Routes */}
          <Route 
            path="/instructor" 
            element={
              <ProtectedRoute allowedRoles={['INSTRUCTOR', 'ADMIN']}>
                <InstructorPage />
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminPage />
              </ProtectedRoute>
            } 
          />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1a1a1a',
            color: '#f5f5f5',
            border: '1px solid #8B4513',
            borderRadius: '12px',
            padding: '16px 24px',
            fontFamily: 'inherit',
            direction: 'rtl',
          },
          success: {
            iconTheme: {
              primary: '#8B4513',
              secondary: '#f5f5f5',
            },
          },
          error: {
            iconTheme: {
              primary: '#dc2626',
              secondary: '#f5f5f5',
            },
          },
        }}
      />
    </div>
  )
}

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  )
}

export default App
