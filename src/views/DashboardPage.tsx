import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Clock, MapPin, Users, Sparkles, Filter, Search, Tag } from 'lucide-react'
import { 
  useGetEventsQuery, 
  useGetSuggestionsQuery, 
  useGetInterestsQuery,
  useGetEventsByInterestQuery,
  type Event 
} from '../store/apiSlice'
import { useAuth } from '../hooks/useAuth'
import EventCard from '../components/EventCard'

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

export default function DashboardPage() {
  const { userId, username } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedInterest, setSelectedInterest] = useState<number | null>(null)
  const [showSuggestions, setShowSuggestions] = useState(false)

  const { data: events, isLoading, error } = useGetEventsQuery()
  const { data: suggestions } = useGetSuggestionsQuery(userId || 0, { skip: !userId })
  const { data: interests } = useGetInterestsQuery()
  const { data: filteredByInterest } = useGetEventsByInterestQuery(selectedInterest || 0, { 
    skip: !selectedInterest 
  })

  const displayedEvents = selectedInterest 
    ? filteredByInterest 
    : showSuggestions && suggestions 
      ? suggestions 
      : events

  const filteredEvents = displayedEvents?.filter(event => 
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="dashboard">
      <div className="container">
        {/* Welcome Section */}
        <section className="dashboard__welcome">
          <h1 className="dashboard__title">
            שלום, {username || 'אורח'}
          </h1>
          <p className="dashboard__subtitle">
            גלו אירועים מרתקים והירשמו עוד היום
          </p>
        </section>

        {/* Search & Filters */}
        <section className="dashboard__filters">
          <div className="search-box">
            <Search size={20} className="search-box__icon" />
            <input
              type="text"
              className="search-box__input"
              placeholder="חיפוש אירועים..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-actions">
            <button 
              className={`filter-btn ${showSuggestions ? 'filter-btn--active' : ''}`}
              onClick={() => {
                setShowSuggestions(!showSuggestions)
                setSelectedInterest(null)
              }}
            >
              <Sparkles size={18} />
              המלצות אישיות
            </button>

            {interests && interests.length > 0 && (
              <div className="interest-filters">
                <Tag size={18} />
                {interests.map(interest => (
                  <button
                    key={interest.id}
                    className={`interest-tag ${selectedInterest === interest.id ? 'interest-tag--active' : ''}`}
                    onClick={() => {
                      setSelectedInterest(selectedInterest === interest.id ? null : interest.id)
                      setShowSuggestions(false)
                    }}
                  >
                    {interest.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Suggestions Section */}
        {showSuggestions && suggestions && suggestions.length > 0 && (
          <section className="dashboard__section">
            <div className="section-header">
              <h2 className="section-title">
                <Sparkles size={24} />
                מותאם אישית עבורך
              </h2>
            </div>
            <div className="events-grid">
              {suggestions.slice(0, 4).map(event => (
                <EventCard key={event.id} event={event} featured />
              ))}
            </div>
          </section>
        )}

        {/* All Events */}
        <section className="dashboard__section">
          <div className="section-header">
            <h2 className="section-title">
              <Calendar size={24} />
              {selectedInterest 
                ? `אירועים לפי תחום עניין` 
                : showSuggestions 
                  ? 'המלצות נוספות' 
                  : 'כל האירועים'}
            </h2>
            <span className="section-count">
              {filteredEvents?.length || 0} אירועים
            </span>
          </div>

          {error ? (
            <div className="error-state">
              <p>אירעה שגיאה בטעינת האירועים</p>
              <button className="btn btn--secondary" onClick={() => window.location.reload()}>
                נסה שוב
              </button>
            </div>
          ) : isLoading ? (
            <div className="events-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card event-card--skeleton">
                  <div className="skeleton skeleton--image" />
                  <div className="card__body">
                    <div className="skeleton skeleton--title" />
                    <div className="skeleton skeleton--text" />
                    <div className="skeleton skeleton--text" style={{ width: '60%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredEvents && filteredEvents.length > 0 ? (
            <div className="events-grid">
              {filteredEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Calendar size={48} className="empty-state__icon" />
              <h3 className="empty-state__title">לא נמצאו אירועים</h3>
              <p className="empty-state__description">
                {searchQuery 
                  ? 'נסו לחפש במונחים אחרים' 
                  : 'אין אירועים זמינים כרגע'}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
