import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import AppointmentCalendar from '../components/Calendar';
import AppointmentForm from '../components/AppointmentForm';

const Booking = () => {
  const { user } = useAuth();
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date());
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchAvailableSlots();
  }, [date]);

  const fetchAvailableSlots = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');
      const dateString = date.toISOString().split('T')[0];
      console.log('Fetching available slots for date:', dateString);
      
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/availability/slots?date=${dateString}`);
      console.log('Available slots response:', response.data);
      
      if (response.data.availabilities && response.data.availabilities.length > 0) {
        // Transform the slots into calendar events
        const events = response.data.availabilities.map(slot => {
          const start = new Date(slot.startDateTime);
          const end = new Date(slot.endDateTime);
          
          return {
            id: slot.id,
            title: `Available - ${slot.admin.name}`,
            start: start,
            end: end,
            adminId: slot.adminId,
            admin: slot.admin,
            type: 'available',
            status: 'available'
          };
        });
        
        console.log('Formatted events:', events);
        setAvailableSlots(events);
      } else {
        console.log('No available slots found');
        setAvailableSlots([]);
      }
    } catch (error) {
      console.error('Error fetching available slots:', error);
      setError('Failed to load available time slots. Please try again.');
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSlot = (slotInfo) => {
    console.log('Slot selected in Booking component:', slotInfo);
    
    if (!user) {
      alert('Please log in to book an appointment');
      return;
    }
    
    // Find the available slot that matches the selected time
    const selectedAvailability = availableSlots.find(slot => 
      slot.start.getTime() === slotInfo.start.getTime() &&
      slot.end.getTime() === slotInfo.end.getTime()
    );
    
    console.log('Selected availability:', selectedAvailability);
    
    if (selectedAvailability) {
      setSelectedSlot({
        start: slotInfo.start,
        end: slotInfo.end,
        adminId: selectedAvailability.adminId,
        admin: selectedAvailability.admin
      });
      setShowForm(true);
    } else {
      alert('Please select an available time slot (shown in blue)');
    }
  };

  const handleBookingSuccess = () => {
    setShowForm(false);
    setSelectedSlot(null);
    setSuccessMessage('Appointment booked successfully!');
    fetchAvailableSlots(); // Refresh available slots
    
    // Clear success message after 5 seconds
    setTimeout(() => {
      setSuccessMessage('');
    }, 5000);
  };

  const handleBookingCancel = () => {
    setShowForm(false);
    setSelectedSlot(null);
  };

  // Test function to check backend connection
  const testBackendConnection = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/health`);
      alert(`Backend connection successful: ${response.data.message}`);
    } catch (error) {
      alert('Backend connection failed. Please make sure the server is running on port 5000.');
    }
  };

  // Test function to check available slots endpoint
  const testSlotsEndpoint = async () => {
    try {
      const dateString = date.toISOString().split('T')[0];
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/availability/slots?date=${dateString}`);
      console.log('Slots endpoint response:', response.data);
      alert(`Slots endpoint successful. Found ${response.data.availabilities?.length || 0} available slots.`);
    } catch (error) {
      console.error('Slots endpoint error:', error);
      alert('Slots endpoint failed. Check console for details.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Book an Appointment</h1>
      
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {successMessage}
        </div>
      )}
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <div className="mb-6">
        <p className="text-gray-600 mb-4">
          Select an available time slot (shown in blue) to book your appointment. Click on a blue time slot to book.
        </p>
        
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">Select Date:</label>
            <input
              type="date"
              value={date.toISOString().split('T')[0]}
              onChange={(e) => setDate(new Date(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={fetchAvailableSlots}
              className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Refresh
            </button>
            <button
              onClick={testBackendConnection}
              className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
            >
              Test Connection
            </button>
            <button
              onClick={testSlotsEndpoint}
              className="px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm"
            >
              Test Slots
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-3">Loading available slots...</span>
        </div>
      ) : (
        <>
          {availableSlots.length === 0 ? (
            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
              No available time slots found for {date.toLocaleDateString()}. Please try another date or contact the administrator.
            </div>
          ) : (
            <>
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-blue-800 font-medium">
                  Found {availableSlots.length} available slot(s) for {date.toLocaleDateString()}.
                </p>
                <p className="text-blue-600 text-sm mt-1">
                  Click on any blue time slot to book an appointment. Each blue block represents an available time slot.
                </p>
              </div>
              <AppointmentCalendar 
                events={availableSlots}
                onSelectSlot={handleSelectSlot}
                height={600}
              />
            </>
          )}
        </>
      )}

      {showForm && (
        <AppointmentForm
          selectedSlot={selectedSlot}
          onSuccess={handleBookingSuccess}
          onCancel={handleBookingCancel}
        />
      )}
    </div>
  );
};

export default Booking;