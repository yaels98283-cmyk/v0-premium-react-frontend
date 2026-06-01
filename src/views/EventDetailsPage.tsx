import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  ArrowRight, 
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { 
  useGetEventByIdQuery, 
  useRegisterForEventMutation,
} from '../store/apiSlice'
import { useAuth, parseServerError } from '../hooks/useAuth'
import SeatSelector from '../components/SeatSelector'

const locationLabels: Record<string, string> = {
  LECTURE_HALL: 'אולם הרצאות',
  COMPUTER_ROOM: 'חדר מחשבים',
  GYM: 'חדר כושר',
  STUDIO: 'סטודיו',
}

const eventTypeLabels: Record<string, string> = {
  LECTURE: 'הרצאה',
  SPORT: 'ספורט',
  WORKSHOP: 'סדנה',
  SHOW: 'הופעה',
}

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { userId } = useAuth()
  const eventId = parseInt(id || '0')

  const { data: event, isLoading, error } = useGetEventByIdQuery(eventId, { skip: !eventId })
  const [registerForEvent, { isLoading: isRegistering }] = useRegisterForEventMutation()

  const handleRegister = async () => {
    if (!userId || !eventId) return

    try {
      await registerForEvent({ eventId, userId }).unwrap()
      toast.success('נרשמת לאירוע בהצלחה!')
    } catch (err) {
      const message = parseServerError(err)
      toast.error(message)
    }
  }

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr)
      return date.toLocaleDateString('he-IL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  if (isLoading) {
    return (
      <div className="event-details">
        <div className="container">
          <div className="event-details__loading">
            <Loader2 size={48} className="spinning" />
            <p>טוען פרטי אירוע...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="event-details">
        <div className="container">
          <div className="error-state">
            <AlertCircle size={48} />
            <h2>האירוע לא נמצא</h2>
            <p>האירוע המבוקש אינו קיים או שאירעה שגיאה בטעינה</p>
            <button className="btn btn--primary" onClick={() => navigate('/')}>
              חזרה לעמוד הראשי
            </button>
          </div>
        </div>
      </div>
    )
  }

  const imageUrl = event.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop'
  const showSeatSelector = event.location === 'LECTURE_HALL'

  return (
    <div className="event-details">
      <div className="container">
        {/* Back Button */}
        <button className="back-button" onClick={() => navigate(-1)}>
          <ArrowRight size={20} />
          חזרה
        </button>

        {/* Hero Section */}
        <div className="event-details__hero">
          <div className="event-details__image-container">
            <img 
              src={imageUrl} 
              alt={event.title}
              className="event-details__image"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop'
              }}
            />
            <div className="event-details__badge">
              {eventTypeLabels[event.eventType]}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="event-details__content">
          <div className="event-details__main">
            <h1 className="event-details__title">{event.title}</h1>
            
            <div className="event-details__meta">
              <div className="meta-item">
                <Calendar size={20} />
                <span>{formatDate(event.date)}</span>
              </div>
              <div className="meta-item">
                <Clock size={20} />
                <span>{event.time}</span>
              </div>
              <div className="meta-item">
                <MapPin size={20} />
                <span>{locationLabels[event.location]}</span>
              </div>
              <div className="meta-item">
                <Users size={20} />
                <span>עד {event.maxParticipants} משתתפים</span>
              </div>
            </div>

            <div className="event-details__description">
              <h2>תיאור האירוע</h2>
              <p>{event.description}</p>
            </div>
          </div>

          {/* Registration Section */}
          <div className="event-details__sidebar">
            <div className="registration-card">
              <h3 className="registration-card__title">הרשמה לאירוע</h3>
              
              {showSeatSelector ? (
                <SeatSelector eventId={eventId} userId={userId || 0} />
              ) : (
                <div className="registration-card__simple">
                  <p className="registration-card__info">
                    האירוע מתקיים ב{locationLabels[event.location]}
                  </p>
                  <button 
                    className="btn btn--primary btn--full"
                    onClick={handleRegister}
                    disabled={isRegistering || !userId}
                  >
                    {isRegistering ? (
                      <>
                        <Loader2 size={20} className="spinning" />
                        נרשם...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={20} />
                        הרשמה לאירוע
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
