import React, { useState } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const AppointmentCalendar = ({ events, onSelectSlot, onSelectEvent, height = 600 }) => {
  const [view, setView] = useState('week');
  const [date, setDate] = useState(new Date());

  const handleNavigate = (newDate) => {
    setDate(newDate);
  };

  const handleView = (newView) => {
    setView(newView);
  };

  const eventStyleGetter = (event) => {
    let backgroundColor = '#3b82f6'; // Default blue for available slots
    
    if (event.status === 'cancelled') {
      backgroundColor = '#ef4444'; // Red for cancelled
    } else if (event.status === 'completed') {
      backgroundColor = '#10b981'; // Green for completed
    } else if (event.status === 'scheduled') {
      backgroundColor = '#8b5cf6'; // Purple for scheduled
    } else if (event.type === 'available') {
      backgroundColor = '#3b82f6'; // Blue for available slots
    }
    
    return {
      style: {
        backgroundColor,
        borderRadius: '5px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block',
        cursor: event.type === 'available' ? 'pointer' : 'default'
      }
    };
  };

  const handleSelectEvent = (event) => {
    console.log('Event clicked:', event);
    if (event.type === 'available' && onSelectSlot) {
      // If it's an available slot, treat it as a slot selection
      onSelectSlot({
        start: event.start,
        end: event.end,
        slots: [event.start, event.end],
        action: 'click',
        adminId: event.adminId,
        admin: event.admin
      });
    } else if (onSelectEvent) {
      onSelectEvent(event);
    }
  };

  const handleSelectSlot = (slotInfo) => {
    console.log('Slot selected:', slotInfo);
    
    // Find if there's an available slot at this time
    const availableSlot = events.find(event => 
      event.type === 'available' &&
      event.start.getTime() === slotInfo.start.getTime() &&
      event.end.getTime() === slotInfo.end.getTime()
    );
    
    if (availableSlot && onSelectSlot) {
      onSelectSlot({
        ...slotInfo,
        adminId: availableSlot.adminId,
        admin: availableSlot.admin
      });
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height }}
        view={view}
        date={date}
        onNavigate={handleNavigate}
        onView={handleView}
        selectable
        onSelectSlot={handleSelectSlot}
        onSelectEvent={handleSelectEvent}
        eventPropGetter={eventStyleGetter}
        messages={{
          next: "Next",
          previous: "Prev",
          today: "Today",
          month: "Month",
          week: "Week",
          day: "Day",
          agenda: "Agenda",
          date: "Date",
          time: "Time",
          event: "Event",
          noEventsInRange: "No events in this range",
        }}
        step={30}
        timeslots={2}
        min={new Date(1970, 1, 1, 8, 0)} // 8:00 AM
        max={new Date(1970, 1, 1, 18, 0)} // 6:00 PM
      />
    </div>
  );
};

export default AppointmentCalendar;