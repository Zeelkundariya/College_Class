import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const UserProfile = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [readingLists, setReadingLists] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('books');

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const [booksRes, listsRes, discussionsRes, meetingsRes] = await Promise.all([
        api.get('/books'),
        api.get('/reading-lists'),
        api.get('/discussions'),
        api.get('/meetings')
      ]);

      const userBooks = booksRes.data.filter(book => book.addedBy._id === user.id);
      setBooks(userBooks);
      setReadingLists(listsRes.data);
      
      const userDiscussions = discussionsRes.data.filter(d => d.createdBy._id === user.id);
      setDiscussions(userDiscussions);
      
      const userMeetings = meetingsRes.data.filter(m => 
        m.organizer._id === user.id || m.attendees.some(a => a._id === user.id)
      );
      setMeetings(userMeetings);
      
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch user data');
      setLoading(false);
    }
  };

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
          <p className="text-xl font-semibold text-gray-700">Loading profile...</p>
        </div>
      </div>
    );
  }

  const totalBooksRead = readingLists.reduce((acc, list) => {
    return acc + list.books.filter(b => b.status === 'completed').length;
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="card bg-white rounded-2xl shadow-lg border border-gray-100 mb-8 overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
          <div className="px-8 pb-8">
            <div className="flex items-end space-x-6 -mt-16">
              <div className="w-32 h-32 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl flex items-center justify-center text-5xl font-bold shadow-2xl border-4 border-white">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="pb-4">
                <h1 className="text-4xl font-bold text-gray-800">{user.name}</h1>
                <p className="text-gray-600 flex items-center mt-1">
                  <svg className="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                  {user.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="text-center bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200 transform hover:scale-105 transition-transform duration-200">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg flex items-center justify-center mx-auto mb-3 shadow-md">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <p className="text-3xl font-bold text-purple-600">{books.length}</p>
                <p className="text-gray-600 text-sm font-medium mt-1">Books Added</p>
              </div>
              <div className="text-center bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-6 border border-pink-200 transform hover:scale-105 transition-transform duration-200">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-lg flex items-center justify-center mx-auto mb-3 shadow-md">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                  </svg>
                </div>
                <p className="text-3xl font-bold text-pink-600">{totalBooksRead}</p>
                <p className="text-gray-600 text-sm font-medium mt-1">Books Read</p>
              </div>
              <div className="text-center bg-gradient-to-br from-rose-50 to-rose-100 rounded-xl p-6 border border-rose-200 transform hover:scale-105 transition-transform duration-200">
                <div className="w-12 h-12 bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-lg flex items-center justify-center mx-auto mb-3 shadow-md">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-3xl font-bold text-rose-600">{discussions.length}</p>
                <p className="text-gray-600 text-sm font-medium mt-1">Discussions</p>
              </div>
              <div className="text-center bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl p-6 border border-purple-200 transform hover:scale-105 transition-transform duration-200">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg flex items-center justify-center mx-auto mb-3 shadow-md">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">{meetings.length}</p>
                <p className="text-gray-600 text-sm font-medium mt-1">Meetings</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="flex border-b overflow-x-auto">
            {[
              { id: 'books', label: 'Books', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
              { id: 'lists', label: 'Lists', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
              { id: 'discussions', label: 'Discussions', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
              { id: 'meetings', label: 'Meetings', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-semibold capitalize transition-all duration-200 flex items-center whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 border-b-2 border-purple-500'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                }`}
              >
                <svg className={`w-5 h-5 mr-2 ${activeTab === tab.id ? 'text-purple-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                </svg>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-8">
            {activeTab === 'books' && (
              <div>
                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-6">
                  My Books ({books.length})
                </h2>
                {books.length === 0 ? (
                  <div className="text-center py-12 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                    <svg className="w-16 h-16 text-purple-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <p className="text-gray-600 font-semibold">You haven't added any books yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {books.map(book => (
                      <div key={book._id} className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all duration-200">
                        <h3 className="font-bold text-lg mb-1 text-gray-800">{book.title}</h3>
                        <p className="text-gray-600 text-sm mb-3 flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {book.author}
                        </p>
                        <div className="flex items-center text-sm bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg px-3 py-2 border border-yellow-200">
                          <span className="text-yellow-500 text-lg mr-1">★</span>
                          <span className="font-semibold text-gray-800">
                            {book.averageRating > 0 ? book.averageRating.toFixed(1) : 'No ratings'}
                          </span>
                          {book.totalRatings > 0 && (
                            <span className="ml-1 text-gray-500">
                              ({book.totalRatings})
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'lists' && (
              <div>
                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-6">
                  Reading Lists ({readingLists.length})
                </h2>
                {readingLists.length === 0 ? (
                  <div className="text-center py-12 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                    <svg className="w-16 h-16 text-purple-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                    <p className="text-gray-600 font-semibold">You haven't created any reading lists yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {readingLists.map(list => (
                      <div key={list._id} className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all duration-200">
                        <h3 className="font-bold text-xl mb-2 text-gray-800">{list.name}</h3>
                        {list.description && (
                          <p className="text-gray-600 mb-3">{list.description}</p>
                        )}
                        <div className="flex items-center text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                          <svg className="w-4 h-4 mr-1 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          <span className="font-medium">{list.books.length} books</span>
                          <span className="mx-2">•</span>
                          <span className={`flex items-center ${list.isPublic ? 'text-green-600' : 'text-gray-600'}`}>
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={list.isPublic ? "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" : "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"} />
                            </svg>
                            {list.isPublic ? 'Public' : 'Private'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'discussions' && (
              <div>
                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-6">
                  My Discussions ({discussions.length})
                </h2>
                {discussions.length === 0 ? (
                  <div className="text-center py-12 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                    <svg className="w-16 h-16 text-purple-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <p className="text-gray-600 font-semibold">You haven't started any discussions yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {discussions.map(discussion => (
                      <div key={discussion._id} className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all duration-200">
                        <h3 className="font-bold text-xl mb-2 text-gray-800">{discussion.title}</h3>
                        <p className="text-gray-700 mb-3 line-clamp-2">{discussion.content}</p>
                        <div className="flex items-center text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                          <svg className="w-4 h-4 mr-1 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                          <span className="font-medium">{discussion.comments.length} comments</span>
                          <span className="mx-2">•</span>
                          <svg className="w-4 h-4 mr-1 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{new Date(discussion.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'meetings' && (
              <div>
                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-6">
                  My Meetings ({meetings.length})
                </h2>
                {meetings.length === 0 ? (
                  <div className="text-center py-12 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                    <svg className="w-16 h-16 text-purple-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-gray-600 font-semibold">You haven't joined any meetings yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {meetings.map(meeting => (
                      <div key={meeting._id} className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all duration-200">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-bold text-xl mb-3 text-gray-800">{meeting.title}</h3>
                            <div className="space-y-2">
                              <p className="text-sm text-gray-600 flex items-center bg-gray-50 rounded-lg px-3 py-2 w-fit">
                                <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {new Date(meeting.scheduledDate).toLocaleString()}
                              </p>
                              <p className="text-sm font-medium flex items-center">
                                <svg className="w-4 h-4 mr-2 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {meeting.organizer._id === user.id ? (
                                  <span className="text-purple-600">Organizer</span>
                                ) : (
                                  <span className="text-gray-600">Attendee</span>
                                )}
                              </p>
                            </div>
                          </div>
                          <span className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                            meeting.status === 'scheduled' ? 'bg-green-100 text-green-700 border border-green-300' :
                            meeting.status === 'completed' ? 'bg-gray-100 text-gray-700 border border-gray-300' :
                            'bg-yellow-100 text-yellow-700 border border-yellow-300'
                          }`}>
                            {meeting.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;