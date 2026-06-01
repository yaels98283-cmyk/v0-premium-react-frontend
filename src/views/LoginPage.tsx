import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Mail, Lock, Loader2, LogIn } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

interface LoginFormData {
  email: string
  password: string
}

export default function LoginPage() {
  const { login, isLoginLoading } = useAuth()
  
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    defaultValues: {
      email: '',
      password: ''
    }
  })

  const onSubmit = async (data: LoginFormData) => {
    await login(data.email, data.password)
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <LogIn size={32} />
            </div>
            <h1 className="auth-title">ברוכים הבאים</h1>
            <p className="auth-subtitle">התחברו כדי להמשיך</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-group">
              <label className="form-label">
                <Mail size={18} />
                אימייל
              </label>
              <input
                type="email"
                className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                placeholder="your@email.com"
                {...register('email', {
                  required: 'שדה האימייל הוא חובה',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'כתובת אימייל לא תקינה'
                  }
                })}
              />
              {errors.email && (
                <span className="form-error">{errors.email.message}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                <Lock size={18} />
                סיסמה
              </label>
              <input
                type="password"
                className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                placeholder="••••••••"
                {...register('password', {
                  required: 'שדה הסיסמה הוא חובה',
                  minLength: {
                    value: 6,
                    message: 'הסיסמה חייבת להכיל לפחות 6 תווים'
                  }
                })}
              />
              {errors.password && (
                <span className="form-error">{errors.password.message}</span>
              )}
            </div>

            <button 
              type="submit" 
              className="btn btn--primary btn--full"
              disabled={isLoginLoading}
            >
              {isLoginLoading ? (
                <>
                  <Loader2 size={20} className="spinning" />
                  מתחבר...
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  התחברות
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              אין לך חשבון?{' '}
              <Link to="/register" className="auth-link">
                הירשם עכשיו
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
