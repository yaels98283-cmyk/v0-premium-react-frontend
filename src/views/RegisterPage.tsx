import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Mail, Lock, User, UserPlus, Loader2, GraduationCap, Users } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

interface RegisterFormData {
  username: string
  email: string
  password: string
  confirmPassword: string
}

export default function RegisterPage() {
  const { register: registerUser, isRegisterLoading } = useAuth()
  const [role, setRole] = useState<'USER' | 'INSTRUCTOR'>('USER')
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<RegisterFormData>({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    }
  })

  const password = watch('password')

  const onSubmit = async (data: RegisterFormData) => {
    await registerUser(data.username, data.email, data.password, role)
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <UserPlus size={32} />
            </div>
            <h1 className="auth-title">הצטרפו אלינו</h1>
            <p className="auth-subtitle">צרו חשבון חדש</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            {/* Role Selector */}
            <div className="form-group">
              <label className="form-label">סוג חשבון</label>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-option ${role === 'USER' ? 'role-option--active' : ''}`}
                  onClick={() => setRole('USER')}
                >
                  <Users size={20} />
                  <span>משתמש רגיל</span>
                </button>
                <button
                  type="button"
                  className={`role-option ${role === 'INSTRUCTOR' ? 'role-option--active' : ''}`}
                  onClick={() => setRole('INSTRUCTOR')}
                >
                  <GraduationCap size={20} />
                  <span>מדריך</span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <User size={18} />
                שם משתמש
              </label>
              <input
                type="text"
                className={`form-input ${errors.username ? 'form-input--error' : ''}`}
                placeholder="השם שלך"
                {...register('username', {
                  required: 'שדה שם המשתמש הוא חובה',
                  minLength: {
                    value: 2,
                    message: 'שם המשתמש חייב להכיל לפחות 2 תווים'
                  },
                  maxLength: {
                    value: 50,
                    message: 'שם המשתמש לא יכול להכיל יותר מ-50 תווים'
                  }
                })}
              />
              {errors.username && (
                <span className="form-error">{errors.username.message}</span>
              )}
            </div>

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
                  },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                    message: 'הסיסמה חייבת להכיל אות גדולה, אות קטנה ומספר'
                  }
                })}
              />
              {errors.password && (
                <span className="form-error">{errors.password.message}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                <Lock size={18} />
                אימות סיסמה
              </label>
              <input
                type="password"
                className={`form-input ${errors.confirmPassword ? 'form-input--error' : ''}`}
                placeholder="••••••••"
                {...register('confirmPassword', {
                  required: 'אנא אמת את הסיסמה',
                  validate: (value) =>
                    value === password || 'הסיסמאות אינן תואמות'
                })}
              />
              {errors.confirmPassword && (
                <span className="form-error">{errors.confirmPassword.message}</span>
              )}
            </div>

            <button 
              type="submit" 
              className="btn btn--primary btn--full"
              disabled={isRegisterLoading}
            >
              {isRegisterLoading ? (
                <>
                  <Loader2 size={20} className="spinning" />
                  נרשם...
                </>
              ) : (
                <>
                  <UserPlus size={20} />
                  הרשמה
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              כבר יש לך חשבון?{' '}
              <Link to="/login" className="auth-link">
                התחבר
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
