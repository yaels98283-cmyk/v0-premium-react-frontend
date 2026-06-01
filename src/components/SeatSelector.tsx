import { useState, useMemo } from 'react'
import { Loader2, Check, X, Armchair } from 'lucide-react'
import toast from 'react-hot-toast'
import { useGetEventSeatsQuery, useBookSeatsMutation, type SeatDTO } from '../store/apiSlice'
import { parseServerError } from '../hooks/useAuth'

interface SeatSelectorProps {
  eventId: number
  userId: number
}

interface SeatButtonProps {
  seat: SeatDTO
  isSelected: boolean
  onToggle: () => void
}

function SeatButton({ seat, isSelected, onToggle }: SeatButtonProps) {
  const isBooked = seat.isBooked

  return (
    <button
      className={`seat ${isBooked ? 'seat--booked' : ''} ${isSelected ? 'seat--selected' : ''}`}
      onClick={onToggle}
      disabled={isBooked}
      title={`שורה ${seat.rowNumber}, מושב ${seat.seatNumber} - ${seat.price} ש"ח`}
    >
      <Armchair size={16} />
      <span className="seat__number">{seat.seatNumber}</span>
    </button>
  )
}

export default function SeatSelector({ eventId, userId }: SeatSelectorProps) {
  const [selectedSeats, setSelectedSeats] = useState<number[]>([])
  
  const { data: seats, isLoading, error } = useGetEventSeatsQuery(eventId)
  const [bookSeats, { isLoading: isBooking }] = useBookSeatsMutation()

  // Group seats by block and row
  const seatsByBlock = useMemo(() => {
    if (!seats) return {}
    
    const grouped: Record<string, Record<number, SeatDTO[]>> = {}
    
    seats.forEach(seat => {
      if (!grouped[seat.blockName]) {
        grouped[seat.blockName] = {}
      }
      if (!grouped[seat.blockName][seat.rowNumber]) {
        grouped[seat.blockName][seat.rowNumber] = []
      }
      grouped[seat.blockName][seat.rowNumber].push(seat)
    })

    // Sort seats within each row
    Object.keys(grouped).forEach(block => {
      Object.keys(grouped[block]).forEach(row => {
        grouped[block][parseInt(row)].sort((a, b) => a.seatNumber - b.seatNumber)
      })
    })

    return grouped
  }, [seats])

  const toggleSeat = (seatId: number) => {
    setSelectedSeats(prev => 
      prev.includes(seatId) 
        ? prev.filter(id => id !== seatId)
        : [...prev, seatId]
    )
  }

  const handleBooking = async () => {
    if (selectedSeats.length === 0) {
      toast.error('יש לבחור לפחות מושב אחד')
      return
    }

    try {
      await bookSeats({ eventId, userId, seatIds: selectedSeats }).unwrap()
      toast.success('המושבים נרשמו בהצלחה!')
      setSelectedSeats([])
    } catch (err) {
      const message = parseServerError(err)
      toast.error(message)
    }
  }

  const totalPrice = useMemo(() => {
    if (!seats) return 0
    return selectedSeats.reduce((sum, seatId) => {
      const seat = seats.find(s => s.id === seatId)
      return sum + (seat?.price || 0)
    }, 0)
  }, [selectedSeats, seats])

  if (isLoading) {
    return (
      <div className="seat-selector__loading">
        <Loader2 size={32} className="spinning" />
        <p>טוען מפת מושבים...</p>
      </div>
    )
  }

  if (error || !seats) {
    return (
      <div className="seat-selector__error">
        <X size={32} />
        <p>שגיאה בטעינת המושבים</p>
      </div>
    )
  }

  return (
    <div className="seat-selector">
      {/* Stage Indicator */}
      <div className="seat-selector__stage">
        <span>במה</span>
      </div>

      {/* Seat Map */}
      <div className="seat-selector__map">
        {Object.entries(seatsByBlock).map(([blockName, rows]) => (
          <div key={blockName} className="seat-block">
            <h4 className="seat-block__title">
              {blockName === 'Main Block' ? 'אולם ראשי' : 'מרפסת'}
            </h4>
            <div className="seat-block__rows">
              {Object.entries(rows)
                .sort(([a], [b]) => parseInt(a) - parseInt(b))
                .map(([rowNum, rowSeats]) => (
                  <div key={rowNum} className="seat-row">
                    <span className="seat-row__label">שורה {rowNum}</span>
                    <div className="seat-row__seats">
                      {rowSeats.map(seat => (
                        <SeatButton
                          key={seat.id}
                          seat={seat}
                          isSelected={selectedSeats.includes(seat.id)}
                          onToggle={() => toggleSeat(seat.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="seat-selector__legend">
        <div className="legend-item">
          <span className="legend-icon legend-icon--available" />
          <span>פנוי</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon legend-icon--selected" />
          <span>נבחר</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon legend-icon--booked" />
          <span>תפוס</span>
        </div>
      </div>

      {/* Summary & Book */}
      <div className="seat-selector__summary">
        <div className="summary-info">
          <p className="summary-info__count">
            {selectedSeats.length} מושבים נבחרו
          </p>
          <p className="summary-info__price">
            סה"כ: <strong>{totalPrice} ש"ח</strong>
          </p>
        </div>
        <button 
          className="btn btn--primary btn--full"
          onClick={handleBooking}
          disabled={isBooking || selectedSeats.length === 0}
        >
          {isBooking ? (
            <>
              <Loader2 size={20} className="spinning" />
              מבצע הזמנה...
            </>
          ) : (
            <>
              <Check size={20} />
              אישור הזמנה
            </>
          )}
        </button>
      </div>
    </div>
  )
}
