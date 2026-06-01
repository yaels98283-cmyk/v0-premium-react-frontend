import { useState } from 'react'
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  Crown, 
  Loader2, 
  AlertCircle,
  Search,
  ChevronUp,
  Award
} from 'lucide-react'
import { 
  useGetAdminStatsQuery, 
  useGetAllUsersQuery,
  usePromoteUserMutation 
} from '../store/apiSlice'
import toast from 'react-hot-toast'

interface AdminStats {
  totalEvents: number
  totalUsers: number
  mostRequestedEventTitle: string
  maxWaitingListCount: number
}

interface UserDTO {
  id: number
  username: string
  role: string
  email: string
}

export default function AdminPage() {
  const [searchTerm, setSearchTerm] = useState('')
  
  const { 
    data: stats, 
    isLoading: statsLoading, 
    error: statsError 
  } = useGetAdminStatsQuery()
  
  const { 
    data: users, 
    isLoading: usersLoading, 
    error: usersError 
  } = useGetAllUsersQuery()
  
  const [promoteUser, { isLoading: promoting }] = usePromoteUserMutation()

  const handlePromote = async (userId: number, username: string) => {
    try {
      await promoteUser(userId).unwrap()
      toast.success(`${username} קודם בהצלחה!`)
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } }
      toast.error(error?.data?.message || 'שגיאה בקידום המשתמש')
    }
  }

  const filteredUsers = users?.filter((user: UserDTO) =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'role-badge role-badge--admin'
      case 'INSTRUCTOR': return 'role-badge role-badge--instructor'
      default: return 'role-badge role-badge--user'
    }
  }

  const getRoleHebrew = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'מנהל'
      case 'INSTRUCTOR': return 'מדריך'
      default: return 'משתמש'
    }
  }

  if (statsLoading || usersLoading) {
    return (
      <div className="loading-container">
        <Loader2 className="loading-spinner" />
        <p>טוען נתוני מערכת...</p>
      </div>
    )
  }

  if (statsError || usersError) {
    return (
      <div className="error-container">
        <AlertCircle size={48} />
        <h2>שגיאה בטעינת הנתונים</h2>
        <p>אנא נסה שוב מאוחר יותר</p>
      </div>
    )
  }

  const adminStats: AdminStats = stats || {
    totalEvents: 0,
    totalUsers: 0,
    mostRequestedEventTitle: 'אין נתונים',
    maxWaitingListCount: 0
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-header__content">
          <Crown className="admin-header__icon" />
          <div>
            <h1>לוח בקרה - מנהל מערכת</h1>
            <p>ניהול וסטטיסטיקות המערכת</p>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <section className="stats-section">
        <h2 className="section-title">סטטיסטיקות מערכת</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--events">
              <Calendar />
            </div>
            <div className="stat-card__content">
              <span className="stat-card__value">{adminStats.totalEvents}</span>
              <span className="stat-card__label">סה"כ אירועים</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--users">
              <Users />
            </div>
            <div className="stat-card__content">
              <span className="stat-card__value">{adminStats.totalUsers}</span>
              <span className="stat-card__label">סה"כ משתמשים</span>
            </div>
          </div>

          <div className="stat-card stat-card--highlight">
            <div className="stat-card__icon stat-card__icon--trending">
              <TrendingUp />
            </div>
            <div className="stat-card__content">
              <span className="stat-card__value stat-card__value--text">
                {adminStats.mostRequestedEventTitle}
              </span>
              <span className="stat-card__label">האירוע המבוקש ביותר</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--waiting">
              <Award />
            </div>
            <div className="stat-card__content">
              <span className="stat-card__value">{adminStats.maxWaitingListCount}</span>
              <span className="stat-card__label">מקסימום ברשימת המתנה</span>
            </div>
          </div>
        </div>
      </section>

      {/* Users Directory */}
      <section className="users-section">
        <div className="users-section__header">
          <h2 className="section-title">ספריית משתמשים</h2>
          <div className="search-box">
            <Search className="search-box__icon" />
            <input
              type="text"
              placeholder="חיפוש לפי שם או אימייל..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-box__input"
            />
          </div>
        </div>

        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>מזהה</th>
                <th>שם משתמש</th>
                <th>אימייל</th>
                <th>תפקיד</th>
                <th>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers?.map((user: UserDTO) => (
                <tr key={user.id}>
                  <td className="user-id">#{user.id}</td>
                  <td className="user-name">{user.username}</td>
                  <td className="user-email">{user.email}</td>
                  <td>
                    <span className={getRoleBadgeClass(user.role)}>
                      {getRoleHebrew(user.role)}
                    </span>
                  </td>
                  <td>
                    {user.role !== 'ADMIN' && (
                      <button
                        className="promote-btn"
                        onClick={() => handlePromote(user.id, user.username)}
                        disabled={promoting}
                        title="קדם משתמש"
                      >
                        {promoting ? (
                          <Loader2 className="btn-spinner" />
                        ) : (
                          <>
                            <ChevronUp />
                            <span>קדם</span>
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredUsers?.length === 0 && (
            <div className="empty-state">
              <Users size={48} />
              <p>לא נמצאו משתמשים התואמים לחיפוש</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
