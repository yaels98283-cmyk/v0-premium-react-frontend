import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Calendar, 
  Clock, 
  MapPin,
  Users,
  Loader2,
  LayoutDashboard,
  X
} from 'lucide-react'
import toast from 'react-hot-toast'
import { 
  useGetEventsByCreatorQuery, 
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
  type Event,
  type CreateEventPayload,
} from '@/store/apiSlice'
import { useAuth } from '@/hooks/useAuth'
import { translateError } from '@/hooks/useAuth'

interface EventFormData {
  title: string
  description: string
  imageUrl: string
  maxParticipants: number
  date: string
  time: string
  location: 'LECTURE_HALL' | 'COMPUTER_ROOM' | 'GYM' | 'STUDIO'
  eventType: 'LECTURE' | 'SPORT' | 'WORKSHOP' | 'SHOW'
}

const locationOptions = [
  { value: 'LECTURE_HALL', label: 'אולם הרצאות' },
  { value: 'COMPUTER_ROOM', label: 'חדר מחשבים' },
  { value: 'GYM', label: 'חדר כושר' },
  { value: 'STUDIO', label: 'סטודיו' },
]

const eventTypeOptions = [
  { value: 'LECTURE', label: 'הרצאה' },
  { value: 'SPORT', label: 'ספורט' },
  { value: 'WORKSHOP', label: 'סדנה' },
  { value: 'SHOW', label: 'הופעה' },
]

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

interface EventFormProps {
  event?: Event
  onClose: () => void
  userId: number
}

const EventForm = ({ event, onClose, userId }: EventFormProps) => {
  const isEditing = !!event
  
  const [createEvent, { isLoading: isCreating }] = useCreateEventMutation()
  const [updateEvent, { isLoading: isUpdating }] = useUpdateEventMutation()
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EventFormData>({
    mode: 'onBlur',
    defaultValues: event ? {
      title: event.title,
      description: event.description,
      imageUrl: event.imageUrl || '',
      maxParticipants: event.maxParticipants,
      date: event.date,
      time: event.time,
      location: event.location,
      eventType: event.eventType,
    } : {
      location: 'LECTURE_HALL',
      eventType: 'LECTURE',
      maxParticipants: 50,
    },
  })
  
  const onSubmit = async (data: EventFormData) => {
    try {
      const payload: CreateEventPayload = {
        ...data,
        creatorId: userId,
        imageUrl: data.imageUrl || undefined,
      }
      
      if (isEditing && event) {
        await updateEvent({ id: event.id, data: payload }).unwrap()
        toast.success('האירוע עודכן בהצלחה!')
      } else {
        await createEvent(payload).unwrap()
        toast.success('האירוע נוצר בהצלחה!')
      }
      
      onClose()
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } | string }
      let message = isEditing ? 'אירעה שגיאה בעדכון האירוע' : 'אירעה שגיאה ביצירת האירוע'
      
      if (typeof err.data === 'object' && err.data?.message) {
        message = translateError(err.data.message)
      } else if (typeof err.data === 'string') {
        message = translateError(err.data)
      }
      
      toast.error(message)
    }
  }
  
  const isLoading = isCreating || isUpdating
  
  return (
    <div className="modal__overlay">
      <div className="modal__content" style={{ maxWidth: '600px' }}>
        <div className="modal__header">
          <h2 className="modal__title">
            {isEditing ? 'עריכת אירוע' : 'יצירת אירוע חדש'}
          </h2>
          <button className="modal__close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="event-form__section">
            <h4 className="event-form__section-title">פרטי האירוע</h4>
            
            <div className={`form-group ${errors.title ? 'form-group--error' : ''}`}>
              <label className="form-group__label">כותרת האירוע</label>
              <input
                type="text"
                className="form-group__input"
                placeholder="הזינו את שם האירוע"
                {...register('title', {
                  required: 'שדה חובה - יש להזין כותרת',
                  minLength: { value: 3, message: 'הכותרת חייבת להכיל לפחות 3 תווים' },
                  maxLength: { value: 100, message: 'הכותרת לא יכולה להכיל יותר מ-100 תווים' },
                })}
              />
              {errors.title && <span className="form-group__error">{errors.title.message}</span>}
            </div>
            
            <div className={`form-group ${errors.description ? 'form-group--error' : ''}`}>
              <label className="form-group__label">תיאור</label>
              <textarea
                className="form-group__input"
                placeholder="תארו את האירוע"
                rows={4}
                {...register('description', {
                  required: 'שדה חובה - יש להזין תיאור',
                  minLength: { value: 10, message: 'התיאור חייב להכיל לפחות 10 תווים' },
                })}
              />
              {errors.description && <span className="form-group__error">{errors.description.message}</span>}
            </div>
            
            <div className="form-group">
              <label className="form-group__label">קישור לתמונה (אופציונלי)</label>
              <input type="url" className="form-group__input" placeholder="https://example.com/image.jpg" {...register('imageUrl')} />
            </div>
          </div>
          
          <div className="event-form__section">
            <h4 className="event-form__section-title">תאריך ומיקום</h4>
            
            <div className="event-form__row">
              <div className={`form-group ${errors.date ? 'form-group--error' : ''}`}>
                <label className="form-group__label">תאריך</label>
                <input type="date" className="form-group__input" {...register('date', { required: 'שדה חובה - יש לבחור תאריך' })} />
                {errors.date && <span className="form-group__error">{errors.date.message}</span>}
              </div>
              
              <div className={`form-group ${errors.time ? 'form-group--error' : ''}`}>
                <label className="form-group__label">שעה</label>
                <input type="time" className="form-group__input" {...register('time', { required: 'שדה חובה - יש לבחור שעה' })} />
                {errors.time && <span className="form-group__error">{errors.time.message}</span>}
              </div>
            </div>
            
            <div className="event-form__row">
              <div className="form-group">
                <label className="form-group__label">מיקום</label>
                <select className="form-group__input" {...register('location')}>
                  {locationOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-group__label">סוג אירוע</label>
                <select className="form-group__input" {...register('eventType')}>
                  {eventTypeOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
            </div>
            
            <div className={`form-group ${errors.maxParticipants ? 'form-group--error' : ''}`}>
              <label className="form-group__label">מספר משתתפים מקסימלי</label>
              <input
                type="number"
                className="form-group__input"
                min={1}
                max={1000}
                {...register('maxParticipants', {
                  required: 'שדה חובה - יש להזין מספר משתתפים',
                  min: { value: 1, message: 'מספר המשתתפים חייב להיות לפחות 1' },
                  max: { value: 1000, message: 'מספר המשתתפים לא יכול לעלות על 1000' },
                  valueAsNumber: true,
                })}
              />
              {errors.maxParticipants && <span className="form-group__error">{errors.maxParticipants.message}</span>}
            </div>
          </div>
          
          <div className="modal__footer">
            <button type="button" className="btn btn--ghost" onClick={onClose}>ביטול</button>
            <button type="submit" className="btn btn--primary" disabled={isLoading}>
              {isLoading ? (<><Loader2 size={18} className="animate-spin" />{isEditing ? 'שומר...' : 'יוצר...'}</>) : isEditing ? 'שמור שינויים' : 'צור אירוע'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

interface InstructorEventCardProps {
  event: Event
  onEdit: () => void
  onDelete: () => void
  isDeleting: boolean
}

const InstructorEventCard = ({ event, onEdit, onDelete, isDeleting }: InstructorEventCardProps) => {
  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric' })
  
  return (
    <div className="card card--hover">
      <div className="card__header">
        <div>
          <h3 className="card__title">{event.title}</h3>
          <span className="badge badge--gold" style={{ marginTop: '8px' }}>{eventTypeLabels[event.eventType] || event.eventType}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn--ghost btn--icon btn--sm" onClick={onEdit} title="ערוך אירוע"><Edit3 size={16} /></button>
          <button className="btn btn--danger btn--icon btn--sm" onClick={onDelete} disabled={isDeleting} title="מחק אירוע">
            {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
          </button>
        </div>
      </div>
      
      <p className="card__body" style={{ marginBottom: '16px' }}>{event.description.substring(0, 100)}{event.description.length > 100 && '...'}</p>
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        <div className="event-card__meta-item"><Calendar size={16} style={{ color: '#c9a66b' }} /><span>{formatDate(event.date)}</span></div>
        <div className="event-card__meta-item"><Clock size={16} style={{ color: '#c9a66b' }} /><span>{event.time}</span></div>
        <div className="event-card__meta-item"><MapPin size={16} style={{ color: '#c9a66b' }} /><span>{locationLabels[event.location] || event.location}</span></div>
        <div className="event-card__meta-item"><Users size={16} style={{ color: '#c9a66b' }} /><span>{event.maxParticipants} משתתפים</span></div>
      </div>
    </div>
  )
}

export const InstructorPage = () => {
  const { getUserId } = useAuth()
  const userId = getUserId()
  
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | undefined>(undefined)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  
  const { data: events, isLoading, error } = useGetEventsByCreatorQuery(userId ?? 0, { skip: !userId })
  const [deleteEvent] = useDeleteEventMutation()
  
  const handleEdit = (event: Event) => { setEditingEvent(event); setIsFormOpen(true) }
  
  const handleDelete = async (eventId: number) => {
    if (!window.confirm('האם אתם בטוחים שברצונכם למחוק את האירוע?')) return
    setDeletingId(eventId)
    try {
      await deleteEvent(eventId).unwrap()
      toast.success('האירוע נמחק בהצלחה')
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } | string }
      let message = 'אירעה שגיאה במחיקת האירוע'
      if (typeof err.data === 'object' && err.data?.message) message = translateError(err.data.message)
      else if (typeof err.data === 'string') message = translateError(err.data)
      toast.error(message)
    } finally { setDeletingId(null) }
  }
  
  const handleCloseForm = () => { setIsFormOpen(false); setEditingEvent(undefined) }
  
  return (
    <div className="page">
      <div className="container">
        <div className="page__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div><h1 className="page__title">ניהול אירועים</h1><p className="page__subtitle">צרו ונהלו את האירועים שלכם</p></div>
          <button className="btn btn--primary" onClick={() => setIsFormOpen(true)}><Plus size={20} />אירוע חדש</button>
        </div>
        
        {error ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px' }}><p style={{ color: '#a84444', marginBottom: '16px' }}>אירעה שגיאה בטעינת האירועים</p><button className="btn btn--secondary" onClick={() => window.location.reload()}>נסה שוב</button></div>
        ) : isLoading ? (
          <div className="grid grid--2">{Array.from({ length: 4 }).map((_, i) => (<div key={i} className="card"><div className="skeleton skeleton--title" style={{ marginBottom: '12px' }} /><div className="skeleton skeleton--text" style={{ marginBottom: '8px' }} /><div className="skeleton skeleton--text" style={{ width: '80%' }} /></div>))}</div>
        ) : events && events.length === 0 ? (
          <div className="empty-state"><LayoutDashboard size={48} className="empty-state__icon" /><h3 className="empty-state__title">אין אירועים עדיין</h3><p className="empty-state__description">צרו את האירוע הראשון שלכם והתחילו להזמין משתתפים</p><button className="btn btn--primary" style={{ marginTop: '24px' }} onClick={() => setIsFormOpen(true)}><Plus size={20} />צור אירוע</button></div>
        ) : (
          <div className="grid grid--2">{events?.map((event) => (<InstructorEventCard key={event.id} event={event} onEdit={() => handleEdit(event)} onDelete={() => handleDelete(event.id)} isDeleting={deletingId === event.id} />))}</div>
        )}
        
        {isFormOpen && userId && <EventForm event={editingEvent} onClose={handleCloseForm} userId={userId} />}
      </div>
    </div>
  )
}
