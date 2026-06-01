import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Home, 
  Calendar, 
  Ticket, 
  LayoutDashboard, 
  Shield, 
  LogOut, 
  Menu, 
  X,
  User
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Navbar() {
  const { user, isAdmin, isInstructor, logout } = useAuth()
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navItems = [
    { path: '/', label: 'ראשי', icon: Home, show: true },
    { path: '/my-bookings', label: 'ההרשמות שלי', icon: Ticket, show: true },
    { path: '/instructor', label: 'ניהול אירועים', icon: LayoutDashboard, show: isInstructor },
    { path: '/admin', label: 'ניהול מערכת', icon: Shield, show: isAdmin },
  ]

  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="navbar">
      <div className="navbar__container">
        <Link to="/" className="navbar__brand">
          <Calendar size={28} />
          <span>מערכת אירועים</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="navbar__nav">
          {navItems.filter(item => item.show).map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`navbar__link ${isActive(item.path) ? 'navbar__link--active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </Link>
          ))}
        </div>

        {/* User Section */}
        <div className="navbar__user">
          <div className="user-info">
            <User size={18} />
            <span className="user-info__name">{user?.username}</span>
            <span className="user-info__role">
              {user?.role === 'ADMIN' ? 'מנהל' : user?.role === 'INSTRUCTOR' ? 'מדריך' : 'משתמש'}
            </span>
          </div>
          <button onClick={logout} className="navbar__logout">
            <LogOut size={18} />
            <span>התנתק</span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="navbar__mobile-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="navbar__mobile-menu">
          {navItems.filter(item => item.show).map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`navbar__mobile-link ${isActive(item.path) ? 'navbar__mobile-link--active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          ))}
          <button onClick={logout} className="navbar__mobile-link navbar__mobile-link--logout">
            <LogOut size={20} />
            <span>התנתק</span>
          </button>
        </div>
      )}
    </nav>
  )
}
