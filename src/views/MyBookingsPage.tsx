import { useState } from 'react'
import { 
  Calendar, 
  Check, 
  Clock, 
  X, 
  AlertCircle, 
  Loader2, 
  Ticket,
  Sparkles
} from 'lucide-react'
import toast from 'react-hot-toast'
import { 
  useGetUserRegistrationsQuery, 
  useConfirmOfferMutation,
  useCancelRegistrationMutation,
  type RegistrationDTO
} from '../store/apiSlice'
import { useAuth, parseServerError } from '../hooks/useAuth'

const statusLabels: Record<string, string> = {
  CONFIRMED: 'מאושר',
  OFFERED: 'מוצע',
  WAITING: 'רשימת המתנה',
  CANCELLED: 'בוטל',
}

const statusColors: Record<string, string> = {
  CONFIRMED: 'status--confirmed',
  OFFERED: 'status--offered',
  WAITING: 'status--waiting',
  CANCELLED: 'status--cancelled',
}

interface RegistrationCardProps {
  registration: RegistrationDTO
  userId: number
  onConfirm: () => void
  onCancel: () => void
  isConfirming: boolean
  isCancelling: boolean
}

function RegistrationCard({ 
  registration, 
  onConfirm, 
  onCancel,
  isConfirming,
  isCancelling 
}: RegistrationCardProps) {
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr)
      return date.toLocaleDateString('he-IL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  const isOffer = registration.status === 'OFFERED'
  const isCancelled = registration.status === 'CANCELLED'

  return (
    <div className={`registration-item ${isOffer ? 'registration-item--offer' : ''}`}>
      <div className="registration-item__header">
        <h3 className="registration-item__title">{registration.eventTitle}</h3>
        <span className={`status-badge ${statusColors[registration.status]}`}>
          {statusLabels[registration.status]}
        </span>
      </div>

      <div className="registration-item__meta">
        <div className="meta-item">
          <Calendar size={16} />
          <span>{formatDate(registration.eventDate)}</span>
        </div>
        <div className="meta-item">
          <Ticket size={16} />
          <span>מזהה הרשמה: {registration.registrationId}</span>
        </div>
      </div>

      {isOffer && (
        <div className="registration-item__offer-alert">
          <Sparkles size={20} />
          <p>התפנה מקום! אשר את ההגעה שלך כדי לשריין את המקום</p>
        </div>
      )}

      <div className="registration-item__actions">
        {isOffer && (
          <button 
            className="btn btn--offer"
            onClick={onConfirm}
            disabled={isConfirming}
          >
            {isConfirming ? (
              <>
                <Loader2 size={18} className="spinning" />
                מאשר...
              </>
            ) : (
              <>
                <Check size={18} />
                אשר הגעה ושריין מקום
              </>
            )}
          </button>
        )}
        
        {!isCancelled && (
          <button 
            className="btn btn--danger-outline"
            onClick={onCancel}
            disabled={isCancelling}
          >
            {isCancelling ? (
              <>
                <Loader2 size={18} className="spinning" />
                מבטל...
              </>
            ) : (
              <>
                <X size={18} />
                בטל הרשמה
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

export default function MyBookingsPage() {
  const { userId } = useAuth()
  const [confirmingId, setConfirmingId] = useState<number | null>(null)
  const [cancellingId, setCancellingId] = useState<number | null>(null)

  const { data: registrations, isLoading, error, refetch } = useGetUserRegistrationsQuery(
    userId || 0, 
    { skip: !userId }
  )
  
  const [confirmOffer] = useConfirmOfferMutation()
  const [cancelRegistration] = useCancelRegistrationMutation()

  const handleConfirm = async (registration: RegistrationDTO) => {
    if (!userId) return
    
    setConfirmingId(registration.registrationId)
    try {
      await confirmOffer({ 
        userId, 
        eventId: registration.eventId 
      }).unwrap()
      toast.success('המקום שוריין בהצלחה!')
      refetch()
    } catch (err) {
      const message = parseServerError(err)
      toast.error(message)
    } finally {
      setConfirmingId(null)
    }
  }

  const handleCancel = async (registration: RegistrationDTO) => {
    if (!userId) return
    
    setCancellingId(registration.registrationId)
    try {
      await cancelRegistration({ 
        userId, 
        eventId: registration.eventId 
      }).unwrap()
      toast.success('ההרשמה בוטלה')
      refetch()
    } catch (err) {
      const message = parseServerError(err)
      toast.error(message)
    } finally {
      setCancellingId(null)
    }
  }

  const confirmedRegistrations = registrations?.filter(r => r.status === 'CONFIRMED') || []
  const offeredRegistrations = registrations?.filter(r => r.status === 'OFFERED') || []
  const waitingRegistrations = registrations?.filter(r => r.status === 'WAITING') || []

  return (
    <div className="my-bookings">
      <div className="container">
        <header className="my-bookings__header">
          <h1 className="my-bookings__title">
            <Ticket size={32} />
            ההרשמות שלי
          </h1>
          <p className="my-bookings__subtitle">
            כאן תוכלו לראות את כל האירועים שנרשמתם אליהם
          </p>
        </header>

        {error ? (
          <div className="error-state">
            <AlertCircle size={48} />
            <p>אירעה שגיאה בטעינת ההרשמות</p>
            <button className="btn btn--secondary" onClick={() => refetch()}>
              נסה שוב
            </button>
          </div>
        ) : isLoading ? (
          <div className="bookings-grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card">
                <div className="skeleton skeleton--title" style={{ marginBottom: '16px' }} />
                <div className="skeleton skeleton--text" style={{ marginBottom: '8px' }} />
                <div className="skeleton skeleton--text" style={{ width: '60%' }} />
              </div>
            ))}
          </div>
        ) : !registrations || registrations.length === 0 ? (
          <div className="empty-state">
            <Ticket size={64} className="empty-state__icon" />
            <h2 className="empty-state__title">אין הרשמות</h2>
            <p className="empty-state__description">
              עדיין לא נרשמתם לאירועים. גלו אירועים חדשים והצטרפו!
            </p>
          </div>
        ) : (
          <>
            {/* Offered - Needs Action */}
            {offeredRegistrations.length > 0 && (
              <section className="bookings-section bookings-section--urgent">
                <h2 className="bookings-section__title">
                  <Sparkles size={24} />
                  דורש פעולה - התפנו מקומות!
                </h2>
                <div className="bookings-grid">
                  {offeredRegistrations.map(reg => (
                    <RegistrationCard
                      key={reg.registrationId}
                      registration={reg}
                      userId={userId || 0}
                      onConfirm={() => handleConfirm(reg)}
                      onCancel={() => handleCancel(reg)}
                      isConfirming={confirmingId === reg.registrationId}
                      isCancelling={cancellingId === reg.registrationId}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Confirmed */}
            {confirmedRegistrations.length > 0 && (
              <section className="bookings-section">
                <h2 className="bookings-section__title">
                  <Check size={24} />
                  הרשמות מאושרות
                </h2>
                <div className="bookings-grid">
                  {confirmedRegistrations.map(reg => (
                    <RegistrationCard
                      key={reg.registrationId}
                      registration={reg}
                      userId={userId || 0}
                      onConfirm={() => handleConfirm(reg)}
                      onCancel={() => handleCancel(reg)}
                      isConfirming={confirmingId === reg.registrationId}
                      isCancelling={cancellingId === reg.registrationId}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Waiting List */}
            {waitingRegistrations.length > 0 && (
              <section className="bookings-section">
                <h2 className="bookings-section__title">
                  <Clock size={24} />
                  רשימת המתנה
                </h2>
                <div className="bookings-grid">
                  {waitingRegistrations.map(reg => (
                    <RegistrationCard
                      key={reg.registrationId}
                      registration={reg}
                      userId={userId || 0}
                      onConfirm={() => handleConfirm(reg)}
                      onCancel={() => handleCancel(reg)}
                      isConfirming={confirmingId === reg.registrationId}
                      isCancelling={cancellingId === reg.registrationId}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}
