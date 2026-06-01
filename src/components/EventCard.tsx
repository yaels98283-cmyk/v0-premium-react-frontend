import { Link } from 'react-router-dom'
import { Calendar, Clock, MapPin, Users, ArrowLeft } from 'lucide-react'
import type { Event } from '../store/apiSlice'

interface EventCardProps {
  event: Event
  featured?: boolean
}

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

const eventTypeColors: Record<string, string> = {
  LECTURE: 'badge--lecture',
  SPORT: 'badge--sport',
  WORKSHOP: 'badge--workshop',
  SHOW: 'badge--show',
}

export default function EventCard({ event, featured }: EventCardProps) {
  const imageUrl = event.imageUrl || `https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop`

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

  return (
    <Link 
      to={`/event/${event.id}`} 
      className={`card event-card ${featured ? 'event-card--featured' : ''}`}
    >
      <div className="event-card__image-container">
        <img 
          src={imageUrl} 
          alt={event.title}
          className="event-card__image"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop'
          }}
        />
        <div className="event-card__overlay">
          <span className={`badge ${eventTypeColors[event.eventType] || ''}`}>
            {eventTypeLabels[event.eventType]}
          </span>
        </div>
      </div>
      
      <div className="card__body">
        <h3 className="event-card__title">{event.title}</h3>
        <p className="event-card__description">
          {event.description.length > 100 
            ? `${event.description.substring(0, 100)}...` 
            : event.description}
        </p>
        
        <div className="event-card__meta">
          <div className="event-card__meta-item">
            <Calendar size={16} />
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="event-card__meta-item">
            <Clock size={16} />
            <span>{event.time}</span>
          </div>
          <div className="event-card__meta-item">
            <MapPin size={16} />
            <span>{locationLabels[event.location]}</span>
          </div>
          <div className="event-card__meta-item">
            <Users size={16} />
            <span>עד {event.maxParticipants} משתתפים</span>
          </div>
        </div>

        <div className="event-card__action">
          <span>לפרטים נוספים</span>
          <ArrowLeft size={18} />
        </div>
      </div>
    </Link>
  )
}
