import { useState, useEffect } from 'react';
import api from '../../utils/api';
import CreateList from './CreateList';

const ReadingLists = () => {
  const [lists, setLists] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedList, setSelectedList] = useState(null);
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [listsRes, booksRes] = await Promise.all([
        api.get('/reading-lists'),
        api.get('/books')
      ]);
      setLists(listsRes.data);
      setBooks(booksRes.data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch data');
      setLoading(false);
    }
  };

  const handleCreateList = async (name, description, isPublic) => {
    try {
      const response = await api.post('/reading-lists', { name, description, isPublic });
      setLists([response.data, ...lists]);
      setShowCreateModal(false);
    } catch (err) {
      alert('Failed to create reading list');
    }
  };

  const handleDeleteList = async (listId) => {
    if (!window.confirm('Are you sure you want to delete this list?')) {
      return;
    }

    try {
      await api.delete(`/reading-lists/${listId}`);
      setLists(lists.filter(list => list._id !== listId));
    } catch (err) {
      alert('Failed to delete reading list');
    }
  };

  const handleAddBook = async () => {
    if (!selectedBook || !selectedList) return;

    try {
      const response = await api.post(`/reading-lists/${selectedList}/books`, {
        bookId: selectedBook,
        status: 'to-read'
      });
      setLists(lists.map(list => 
        list._id === selectedList ? response.data : list
      ));
      setShowAddBookModal(false);
      setSelectedBook('');
      setSelectedList(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add book to list');
    }
  };

  const handleRemoveBook = async (listId, bookId) => {
    try {
      await api.delete(`/reading-lists/${listId}/books/${bookId}`);
      setLists(lists.map(list => {
        if (list._id === listId) {
          return {
            ...list,
            books: list.books.filter(b => b.book._id !== bookId)
          };
        }
        return list;
      }));
    } catch (err) {
      alert('Failed to remove book from list');
    }
  };

  const handleUpdateStatus = async (listId, bookId, newStatus) => {
    try {
      const response = await api.put(`/reading-lists/${listId}/books/${bookId}`, {
        status: newStatus
      });
      setLists(lists.map(list => 
        list._id === listId ? response.data : list
      ));
    } catch (err) {
      alert('Failed to update book status');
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
          <p className="text-xl font-semibold text-gray-700">Loading reading lists...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                My Reading Lists
              </h1>
              <p className="text-gray-600 mt-1">Organize your reading journey</p>
            </div>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)} 
            className="bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden group"
          >
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-pink-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
            <span className="relative flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create List
            </span>
          </button>
        </div>

        {lists.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="inline-block p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full mb-4">
              <svg className="w-16 h-16 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-gray-800 mb-2">No reading lists yet</p>
            <p className="text-gray-500 mb-6">Create your first list to organize your books!</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 font-semibold"
            >
              Create First List
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {lists.map(list => (
              <div key={list._id} className="card bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300">
                <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-800 mb-2">{list.name}</h3>
                      {list.description && (
                        <p className="text-gray-600 mb-3">{list.description}</p>
                      )}
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                        list.isPublic 
                          ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border border-green-300' 
                          : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 border border-gray-300'
                      }`}>
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={list.isPublic ? "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" : "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"} />
                        </svg>
                        {list.isPublic ? 'Public' : 'Private'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteList(list._id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-all duration-200 group"
                      title="Delete list"
                    >
                      <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-gray-700 flex items-center">
                        <svg className="w-4 h-4 mr-1 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        {list.books.length} book{list.books.length !== 1 && 's'}
                      </p>
                      {list.books.length > 0 && (
                        <div className="flex gap-1">
                          {['to-read', 'reading', 'completed'].map(status => {
                            const count = list.books.filter(b => b.status === status).length;
                            const colors = {
                              'to-read': 'bg-blue-100 text-blue-700',
                              'reading': 'bg-yellow-100 text-yellow-700',
                              'completed': 'bg-green-100 text-green-700'
                            };
                            return count > 0 ? (
                              <span key={status} className={`text-xs px-2 py-1 rounded-full ${colors[status]} font-medium`}>
                                {count}
                              </span>
                            ) : null;
                          })}
                        </div>
                      )}
                    </div>
                    
                    {list.books.length > 0 ? (
                      <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                        {list.books.map(item => (
                          <div key={item._id} className="flex justify-between items-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200 hover:border-purple-300 transition-colors duration-200">
                            <div className="flex-1 min-w-0 mr-3">
                              <p className="font-semibold text-sm text-gray-800 truncate">{item.book.title}</p>
                              <p className="text-xs text-gray-600 flex items-center">
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {item.book.author}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={item.status}
                                onChange={(e) => handleUpdateStatus(list._id, item.book._id, e.target.value)}
                                className="text-xs border-2 border-gray-300 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 cursor-pointer font-medium"
                              >
                                <option value="to-read">📚 To Read</option>
                                <option value="reading">📖 Reading</option>
                                <option value="completed">✅ Done</option>
                              </select>
                              <button
                                onClick={() => handleRemoveBook(list._id, item.book._id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-all duration-200"
                                title="Remove book"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                        <svg className="w-12 h-12 text-purple-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        <p className="text-sm text-gray-600">No books yet</p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setSelectedList(list._id);
                      setShowAddBookModal(true);
                    }}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden group"
                  >
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-pink-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                    <span className="relative flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Add Book
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showCreateModal && (
          <CreateList
            onClose={() => setShowCreateModal(false)}
            onCreate={handleCreateList}
          />
        )}

        {showAddBookModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border border-gray-100 animate-fadeIn">
              <div className="flex items-center mb-6">
                <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl shadow-lg mr-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  Add Book to List
                </h3>
              </div>
              <div className="relative mb-6">
                <select
                  value={selectedBook}
                  onChange={(e) => setSelectedBook(e.target.value)}
                  className="input-field w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white appearance-none cursor-pointer"
                >
                  <option value="">Select a book</option>
                  {books.map(book => (
                    <option key={book._id} value={book._id}>
                      {book.title} by {book.author}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleAddBook}
                  disabled={!selectedBook}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group"
                >
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-pink-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                  <span className="relative">Add Book</span>
                </button>
                <button
                  onClick={() => {
                    setShowAddBookModal(false);
                    setSelectedBook('');
                    setSelectedList(null);
                  }}
                  className="flex-1 bg-white text-gray-700 font-semibold py-3 px-4 rounded-lg border-2 border-gray-300 hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #a855f7, #ec4899);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #9333ea, #db2777);
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ReadingLists;