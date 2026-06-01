import { useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import type { RootState, AppDispatch } from '../store'
import { setCredentials, setUser, logout as logoutAction } from '../store/authSlice'
import { 
  useLoginMutation, 
  useRegisterMutation, 
  useLazyGetUserByEmailQuery,
  type LoginPayload,
  type RegisterPayload 
} from '../store/apiSlice'

// Error translation helper
export const translateError = (message: string): string => {
  const errorMap: Record<string, string> = {
    'Email already exists': 'כתובת האימייל כבר קיימת במערכת',
    'Invalid credentials': 'פרטי ההתחברות שגויים',
    'User not found': 'המשתמש לא נמצא',
    'is already booked!': 'המושב כבר תפוס!',
    'Event is full': 'האירוע מלא',
    'Already registered': 'כבר נרשמת לאירוע זה',
    'Registration not found': 'ההרשמה לא נמצאה',
    'Unauthorized': 'אין לך הרשאה לבצע פעולה זו',
    'Event not found': 'האירוע לא נמצא',
    'Invalid email format': 'פורמט האימייל שגוי',
    'Password too short': 'הסיסמה קצרה מדי',
    'Network Error': 'שגיאת רשת - אנא בדוק את החיבור שלך',
  }
  
  for (const [key, value] of Object.entries(errorMap)) {
    if (message.toLowerCase().includes(key.toLowerCase())) {
      return value
    }
  }
  
  return message || 'אירעה שגיאה, אנא נסה שוב'
}

// Parse server error response
export const parseServerError = (error: unknown): string => {
  if (typeof error === 'object' && error !== null) {
    const err = error as { data?: { message?: string }; error?: string; message?: string }
    if (err.data?.message) return translateError(err.data.message)
    if (err.error) return translateError(err.error)
    if (err.message) return translateError(err.message)
  }
  return translateError('אירעה שגיאה לא צפויה')
}

export function useAuth() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  
  const { token, user, isAuthenticated } = useSelector((state: RootState) => state.auth)
  
  const [loginMutation, { isLoading: isLoginLoading }] = useLoginMutation()
  const [registerMutation, { isLoading: isRegisterLoading }] = useRegisterMutation()
  const [getUserByEmail] = useLazyGetUserByEmailQuery()
  
  const login = useCallback(async (email: string, password: string) => {
    try {
      const payload: LoginPayload = {
        credentials: { email, password }
      }
      
      const token = await loginMutation(payload).unwrap()
      
      // Fetch user profile
      const userResult = await getUserByEmail(email).unwrap()
      
      dispatch(setCredentials({
        token,
        user: {
          id: userResult.id,
          username: userResult.username,
          email: userResult.email,
          role: userResult.role,
        }
      }))
      
      toast.success('התחברת בהצלחה!')
      navigate('/')
      return true
    } catch (error) {
      const message = parseServerError(error)
      toast.error(message)
      return false
    }
  }, [loginMutation, getUserByEmail, dispatch, navigate])
  
  const register = useCallback(async (
    username: string, 
    email: string, 
    password: string,
    role: 'USER' | 'INSTRUCTOR'
  ) => {
    try {
      const payload: RegisterPayload = {
        username,
        credentials: { email, password },
        role
      }
      
      await registerMutation(payload).unwrap()
      
      toast.success('נרשמת בהצלחה! אנא התחבר')
      navigate('/login')
      return true
    } catch (error) {
      const message = parseServerError(error)
      toast.error(message)
      return false
    }
  }, [registerMutation, navigate])
  
  const logout = useCallback(() => {
    dispatch(logoutAction())
    toast.success('התנתקת בהצלחה')
    navigate('/login')
  }, [dispatch, navigate])
  
  const updateUser = useCallback((userData: { id: number; username: string; email: string; role: 'USER' | 'INSTRUCTOR' | 'ADMIN' }) => {
    dispatch(setUser(userData))
  }, [dispatch])
  
  // Helper functions
  const isAdmin = user?.role === 'ADMIN'
  const isInstructor = user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN'
  const userId = user?.id || null
  const username = user?.username || null
  const userRole = user?.role || null
  const userEmail = user?.email || null
  
  return {
    // State
    token,
    user,
    isAuthenticated,
    isAdmin,
    isInstructor,
    userId,
    username,
    userRole,
    userEmail,
    
    // Loading states
    isLoginLoading,
    isRegisterLoading,
    
    // Actions
    login,
    register,
    logout,
    updateUser,
  }
}
