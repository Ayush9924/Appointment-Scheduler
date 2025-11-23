import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import AppointmentCalendar from '../components/Calendar';

const Dashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0
  });

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      let url = `${process.env.REACT_APP_API_URL}/api/appointments`;
      if (filter !== 'all') {
        url += `?status=${filter}`;
      }
      
      const response = await axios.get(url);
      setAppointments(response.data.appointments);
      
      // Calculate statistics
      const allAppointments = response.data.appointments;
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

  // Replace the existing handleCancelAppointment and handleStatusChange functions with these:

const handleCancelAppointment = async (id) => {
  if (!window.confirm('Are you sure you want to cancel this appointment?')) {
    return;
  }

  try {
    await axios.put(`${process.env.REACT_APP_API_URL}/api/appointments/${id}/cancel`);
    // Refresh the appointments list
    fetchAppointments();
    alert('Appointment cancelled successfully');
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    alert('Failed to cancel appointment');
  }
};

const handleStatusChange = async (id, newStatus) => {
  try {
    if (newStatus === 'cancelled') {
      if (!window.confirm('Are you sure you want to cancel this appointment?')) {
        return;
      }
      await axios.put(`${process.env.REACT_APP_API_URL}/api/appointments/${id}/cancel`);
    } else {
      await axios.patch(`${process.env.REACT_APP_API_URL}/api/appointments/${id}`, { status: newStatus });
    }
    // Refresh the appointments list
    fetchAppointments();
    alert(`Appointment ${newStatus} successfully`);
  } catch (error) {
    console.error('Error updating appointment status:', error);
    alert('Failed to update appointment status');
  }
};

  const formatEvents = () => {
    return appointments.map(appt => ({
      id: appt.id,
      title: user.role === 'client' 
        ? `Appointment with ${appt.admin.name}` 
        : `Appointment with ${appt.user.name}`,
      start: new Date(appt.startTime),
      end: new Date(appt.endTime),
      status: appt.status,
      notes: appt.notes,
      user: appt.user,
      admin: appt.admin
    }));
  };

  const handleSelectEvent = (event) => {
    // Show appointment details
    alert(`Appointment Details:\n${user.role === 'client' ? `With: ${event.admin.name}` : `Client: ${event.user.name}`}\nTime: ${event.start.toLocaleString()} - ${event.end.toLocaleString()}\nStatus: ${event.status}\nNotes: ${event.notes || 'None'}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      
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

      {/* Filter Buttons */}
      <div className="mb-6">
        <div className="flex space-x-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            All Appointments
          </button>
          <button
            onClick={() => setFilter('scheduled')}
            className={`px-4 py-2 rounded ${filter === 'scheduled' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded ${filter === 'completed' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Completed
          </button>
                    <button
            onClick={() => setFilter('cancelled')}
            className={`px-4 py-2 rounded ${filter === 'cancelled' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Cancelled
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4">Appointment Calendar</h2>
          <AppointmentCalendar 
            events={formatEvents()} 
            height={400}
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
                        <p className="font-medium">
                          {user.role === 'client' 
                            ? `With: ${appt.admin.name}` 
                            : `Client: ${appt.user.name}`}
                        </p>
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
                            {user.role === 'client' && (
                              <button
                                onClick={() => handleCancelAppointment(appt.id)}
                                className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded hover:bg-red-200"
                              >
                                Cancel
                              </button>
                            )}
                            {user.role === 'admin' && (
                              <>
                                <button
                                  onClick={() => handleStatusChange(appt.id, 'completed')}
                                  className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleCancelAppointment(appt.id)}
                                  className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded hover:bg-red-200"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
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
    </div>
  );
};

export default Dashboard;