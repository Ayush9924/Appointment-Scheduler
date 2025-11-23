import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AppointmentForm = ({ selectedSlot, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    startTime: '',
    endTime: '',
    notes: '',
    adminId: ''
  });
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    if (selectedSlot) {
      const start = new Date(selectedSlot.start);
      const end = new Date(selectedSlot.end);
      
      setFormData(prev => ({
        ...prev,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        adminId: selectedSlot.adminId || '1'
      }));
    }
  }, [selectedSlot]);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      // Try to fetch admins from the API
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/users/admins`);
      setAdmins(response.data.admins);
    } catch (error) {
      console.error('Error fetching admins:', error);
      // If the endpoint doesn't exist, create a fallback
      if (selectedSlot && selectedSlot.admin) {
        setAdmins([selectedSlot.admin]);
      } else {
        setAdmins([{ id: 1, name: 'Administrator' }]);
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate form data
    if (!formData.adminId) {
      setError('Please select a service provider');
      setLoading(false);
      return;
    }

    try {
      console.log('Creating appointment with data:', formData);
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/appointments`, formData);
      console.log('Appointment created successfully:', response.data);
      onSuccess();
    } catch (error) {
      console.error('Create appointment error:', error);
      setError(error.response?.data?.message || 'Failed to create appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedSlot) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Book Appointment</h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Start Time
            </label>
            <input
              type="text"
              value={new Date(formData.startTime).toLocaleString()}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
              disabled
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              End Time
            </label>
            <input
              type="text"
              value={new Date(formData.endTime).toLocaleString()}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
              disabled
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Service Provider
            </label>
            <select
              name="adminId"
              value={formData.adminId}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select a provider</option>
              {admins.map(admin => (
                <option key={admin.id} value={admin.id}>
                  {admin.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Notes (Optional)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              rows="3"
              placeholder="Any special requests or notes"
            />
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Booking...' : 'Book Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentForm;