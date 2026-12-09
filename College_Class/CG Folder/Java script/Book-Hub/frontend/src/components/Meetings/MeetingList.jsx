import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const MeetingList = () => {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', bookId: '', scheduledDate: '',
    location: 'Online', meetingLink: '', maxAttendees: '50'
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [meetingsRes, booksRes] = await Promise.all([api.get('/meetings'), api.get('/books')]);
      setMeetings(meetingsRes.data);
      setBooks(booksRes.data);
      setLoading(false);
    } catch (err) { setLoading(false); }
  };

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.scheduledDate) return alert('Fill required fields');
    try {
      const response = await api.post('/meetings', {...formData, bookId: formData.bookId || null, maxAttendees: parseInt(formData.maxAttendees)});
      setMeetings([response.data, ...meetings]);
      setShowCreateModal(false);
      setFormData({title: '', description: '', bookId: '', scheduledDate: '', location: 'Online', meetingLink: '', maxAttendees: '50'});
    } catch (err) { alert('Failed to create meeting'); }
  };

  const handleJoinMeeting = async (meetingId) => {
    try {
      const response = await api.put(`/meetings/${meetingId}/join`);
      setMeetings(meetings.map(m => m._id === meetingId ? response.data : m));
    } catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const handleLeaveMeeting = async (meetingId) => {
    try {
      const response = await api.put(`/meetings/${meetingId}/leave`);
      setMeetings(meetings.map(m => m._id === meetingId ? response.data : m));
    } catch (err) { alert('Failed'); }
  };

  const handleDeleteMeeting = async (meetingId) => {
    if (!window.confirm('Delete this meeting?')) return;
    try {
      await api.delete(`/meetings/${meetingId}`);
      setMeetings(meetings.filter(m => m._id !== meetingId));
    } catch (err) { alert('Failed'); }
  };

  const isAttending = (meeting) => meeting.attendees.some(a => a._id === user.id);
  const isOrganizer = (meeting) => meeting.organizer._id === user.id;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
        <div className="text-center">
          <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-4">
            <svg className="animate-spin h-12 w-12 text-purple-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <p className="text-xl font-semibold text-gray-700">Loading meetings...</p>
        </div>
      </div>
    );
  }

  const upcomingMeetings = meetings.filter(m => new Date(m.scheduledDate) >= new Date() && m.status === 'scheduled');
  const pastMeetings = meetings.filter(m => new Date(m.scheduledDate) < new Date() || m.status === 'completed');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">Reading Meetings</h1>
              <p className="text-gray-600 mt-1">Connect with fellow book lovers</p>
            </div>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden group">
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-pink-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
            <span className="relative flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Organize Meeting
            </span>
          </button>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-6">Upcoming Meetings</h2>
          {upcomingMeetings.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-gray-100">
              <div className="inline-block p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full mb-4">
                <svg className="w-16 h-16 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-gray-600 font-semibold">No upcoming meetings</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {upcomingMeetings.map(meeting => (
                <div key={meeting._id} className="card bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300">
                  <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-2xl font-bold text-gray-800 flex-1">{meeting.title}</h3>
                      {isOrganizer(meeting) && (
                        <button onClick={() => handleDeleteMeeting(meeting._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-all ml-2 group">
                          <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      )}
                    </div>
                    {meeting.book && (
                      <div className="mb-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-3 border border-purple-200">
                        <p className="text-sm font-medium text-purple-700">{meeting.book.title} by {meeting.book.author}</p>
                      </div>
                    )}
                    <p className="text-gray-700 mb-4">{meeting.description}</p>
                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2">
                        <svg className="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="font-medium">{new Date(meeting.scheduledDate).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2">
                        <svg className="w-5 h-5 mr-2 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        {meeting.location}
                      </div>
                      {meeting.meetingLink && (
                        <div className="flex items-center bg-blue-50 rounded-lg px-3 py-2 border border-blue-200">
                          <a href={meeting.meetingLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">Join Link</a>
                        </div>
                      )}
                      <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                        <span className="font-medium">{meeting.attendees.length}/{meeting.maxAttendees} attendees</span>
                      </div>
                    </div>
                    {!isOrganizer(meeting) && (
                      isAttending(meeting) ? (
                        <button onClick={() => handleLeaveMeeting(meeting._id)} className="w-full bg-white text-gray-700 font-semibold py-3 px-4 rounded-lg border-2 border-gray-300 hover:border-red-400 hover:text-red-600 transition-all">Leave</button>
                      ) : (
                        <button onClick={() => handleJoinMeeting(meeting._id)} disabled={meeting.attendees.length >= meeting.maxAttendees} className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-50 relative overflow-hidden group">
                          <span className="absolute inset-0 bg-gradient-to-r from-pink-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                          <span className="relative">{meeting.attendees.length >= meeting.maxAttendees ? 'Full' : 'Join'}</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-6">Organize Meeting</h2>
              <div className="space-y-4">
                <input type="text" className="input-field w-full px-4 py-3 border rounded-lg" placeholder="Title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
                <textarea className="input-field w-full px-4 py-3 border rounded-lg" rows="3" placeholder="Description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                <input type="datetime-local" className="input-field w-full px-4 py-3 border rounded-lg" value={formData.scheduledDate} onChange={(e) => setFormData({...formData, scheduledDate: e.target.value})} />
                <div className="flex gap-3">
                  <button onClick={handleCreateMeeting} className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 rounded-lg">Create</button>
                  <button onClick={() => setShowCreateModal(false)} className="flex-1 bg-white text-gray-700 border-2 border-gray-300 font-semibold py-3 rounded-lg">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingList;