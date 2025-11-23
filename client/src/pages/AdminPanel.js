import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import AppointmentCalendar from '../components/Calendar';
import AvailabilityForm from '../components/AvailabilityForm';

const AdminPanel = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('appointments');
  const [stats, setStats] = useState({
    total: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAppointments();
    }
  }, [user]);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/appointments`);
      const allAppointments = response.data.appointments;
      setAppointments(allAppointments);
      
      // Calculate statistics
      setStats({
        total: allAppointments.length,
        scheduled: allAppointments.filter(a => a.status === 'scheduled').length,
        completed: allAppointments.filter(a => a.status === 'completed').length,
        cancelled: allAppointments.filter(a => a.status === 'cancelled').length
      });
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      if (newStatus === 'cancelled') {
        await axios.put(`${process.env.REACT_APP_API_URL}/api/appointments/${appointmentId}/cancel`);
      } else {
        await axios.patch(`${process.env.REACT_APP_API_URL}/api/appointments/${appointmentId}`, { status: newStatus });
      }
      // Refresh the appointments list
      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment status:', error);
      alert('Failed to update appointment status');
    }
  };

  const formatEvents = () => {
    return appointments.map(appt => ({
      id: appt.id,
      title: `Appointment with ${appt.user.name}`,
      start: new Date(appt.startTime),
      end: new Date(appt.endTime),
      status: appt.status,
      notes: appt.notes,
      client: appt.user
    }));
  };

  const handleSelectEvent = (event) => {
    // Show appointment details in a modal or side panel
    alert(`Appointment Details:\nClient: ${event.client.name}\nTime: ${event.start.toLocaleString()} - ${event.end.toLocaleString()}\nStatus: ${event.status}\nNotes: ${event.notes || 'None'}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Access denied. Admin privileges required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Admin Panel</h1>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-600">Total Appointments</h3>
          <p className="text-3xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-600">Scheduled</h3>
          <p className="text-3xl font-bold text-blue-600">{stats.scheduled}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-600">Completed</h3>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-600">Cancelled</h3>
          <p className="text-3xl font-bold text-red-600">{stats.cancelled}</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('appointments')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'appointments'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            All Appointments
          </button>
          <button
            onClick={() => setActiveTab('availability')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'availability'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Set Availability
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'appointments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl font-semibold mb-4">Appointment Calendar</h2>
            <AppointmentCalendar 
              events={formatEvents()} 
              height={500}
              onSelectEvent={handleSelectEvent}
            />
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Appointment List</h2>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {appointments.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  No appointments found
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {appointments.map(appt => (
                    <li key={appt.id} className="p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-medium">Client: {appt.user.name}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(appt.startTime).toLocaleString()} - {new Date(appt.endTime).toLocaleString()}
                          </p>
                          <p className="text-sm">
                            Status: <span className={`font-medium ${
                              appt.status === 'scheduled' ? 'text-blue-600' :
                              appt.status === 'completed' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {appt.status}
                            </span>
                          </p>
                          {appt.notes && (
                            <p className="text-sm text-gray-600 mt-1">Notes: {appt.notes}</p>
                          )}
                        </div>
                        <div className="flex flex-col space-y-2">
                          {appt.status === 'scheduled' && (
                            <>
                              <button
                                onClick={() => handleStatusChange(appt.id, 'completed')}
                                className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200"
                              >
                                Complete
                              </button>
                              <button
                                onClick={() => handleStatusChange(appt.id, 'cancelled')}
                                className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded hover:bg-red-200"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'availability' && (
        <div>
          <AvailabilityForm />
        </div>
      )}
    </div>
  );
};

export default AdminPanel;