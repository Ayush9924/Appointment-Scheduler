import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const daysOfWeek = [
  { id: 0, name: 'Sunday' },
  { id: 1, name: 'Monday' },
  { id: 2, name: 'Tuesday' },
  { id: 3, name: 'Wednesday' },
  { id: 4, name: 'Thursday' },
  { id: 5, name: 'Friday' },
  { id: 6, name: 'Saturday' },
];

// Generate time options from 8:00 to 18:00 in 30-minute increments
const timeOptions = [];
for (let hour = 8; hour <= 18; hour++) {
  for (let minute = 0; minute < 60; minute += 30) {
    const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    timeOptions.push(timeString);
  }
}

const AvailabilityForm = () => {
  const [availabilities, setAvailabilities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [fetchLoading, setFetchLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchAdminAvailability();
  }, []);

  const fetchAdminAvailability = async () => {
    try {
      setFetchLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/availability/admin`);
      setAvailabilities(response.data.availability || []);
    } catch (error) {
      console.error('Error fetching admin availability:', error);
      // If endpoint doesn't exist yet, start with empty array
      setAvailabilities([]);
    } finally {
      setFetchLoading(false);
    }
  };

  const addAvailability = () => {
  setAvailabilities([
    ...availabilities,
    { dayOfWeek: 1, startTime: '09:00', endTime: '23:00' }
  ]);
};

  const removeAvailability = (index) => {
    setAvailabilities(availabilities.filter((_, i) => i !== index));
  };

  const updateAvailability = (index, field, value) => {
    const updated = [...availabilities];
    updated[index][field] = field === 'dayOfWeek' ? parseInt(value) : value;
    setAvailabilities(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // Validate all fields are filled
    const hasEmptyFields = availabilities.some(slot => 
      !slot.dayOfWeek || !slot.startTime || !slot.endTime
    );

    if (hasEmptyFields) {
      setMessage('Please fill all fields for each time slot');
      setLoading(false);
      return;
    }

    try {
      console.log('Sending availability data:', availabilities);
      
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/availability`, { 
        availabilities 
      });
      
      setMessage('Availability updated successfully!');
      // Refresh the availability data
      fetchAdminAvailability();
    } catch (error) {
      console.error('Error updating availability:', error);
      setMessage(error.response?.data?.message || 'Failed to update availability. Please check the console for details.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Set Your Availability</h2>
      
      {message && (
        <div className={`mb-4 p-3 rounded ${
          message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {message}
        </div>
      )}
      
      <div className="mb-6">
        <p className="text-gray-600 mb-2">
          Set your weekly availability. Clients will be able to book appointments during these times.
        </p>
        <button
          type="button"
          onClick={addAvailability}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 mb-4"
        >
          Add Time Slot
        </button>
      </div>
      
      <form onSubmit={handleSubmit}>
        {availabilities.length === 0 ? (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
            No availability slots added. Click "Add Time Slot" to create your availability schedule.
          </div>
        ) : (
          availabilities.map((availability, index) => (
            <div key={index} className="border p-4 rounded-md mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Day of Week
                </label>
                <select
                  value={availability.dayOfWeek || ''}
                  onChange={(e) => updateAvailability(index, 'dayOfWeek', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Select day</option>
                  {daysOfWeek.map(day => (
                    <option key={day.id} value={day.id}>
                      {day.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Start Time
                </label>
                <select
                  value={availability.startTime || ''}
                  onChange={(e) => updateAvailability(index, 'startTime', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Select start time</option>
                  {timeOptions.map(time => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  End Time
                </label>
                <select
                  value={availability.endTime || ''}
                  onChange={(e) => updateAvailability(index, 'endTime', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Select end time</option>
                  {timeOptions.map(time => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => removeAvailability(index)}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
        
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || availabilities.length === 0}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Availability'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AvailabilityForm;