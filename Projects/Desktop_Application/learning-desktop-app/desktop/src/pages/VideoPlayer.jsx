import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Circle, Save, ChevronLeft, Loader2 } from 'lucide-react';
import API from '../api/axios';

const VideoPlayer = () => {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [playlist, setPlaylist] = useState([]);
  
  // Progress states
  const [notes, setNotes] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // UI states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  // Fetch Video and Playlist
  useEffect(() => {
    const fetchVideoData = async () => {
      setIsLoading(true);
      setError('');
      setSaveMessage('');
      
      try {
        // 1. Fetch current video
        const videoRes = await API.get(`/videos/${id}`);
        const currentVideo = videoRes.data.data;
        setVideo(currentVideo);
        
        // 2. Fetch the subject's playlist
        const subjectId = currentVideo.subjectId._id;
        const playlistRes = await API.get(`/subjects/${subjectId}/videos`);
        setPlaylist(playlistRes.data.data);

        // 3. Fetch user's progress to prepopulate notes and completion state
        const progressRes = await API.get('/progress');
        const userProgressArray = progressRes.data.data;
        const currentProgress = userProgressArray.find(p => p.videoId?._id === id);
        
        if (currentProgress) {
          setNotes(currentProgress.notes || '');
          setIsCompleted(currentProgress.isCompleted || false);
        } else {
          setNotes('');
          setIsCompleted(false);
          // Implicitly create an empty progress record to update lastAccessedAt
          await API.post(`/progress/${id}`, { isCompleted: false, notes: '' });
        }
        
      } catch (err) {
        console.error('Failed to fetch video data:', err);
        setError('Failed to load the video player.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchVideoData();
  }, [id]);

  // Handle Save Notes
  const handleSaveNotes = async () => {
    setIsSaving(true);
    setSaveMessage('');
    try {
      await API.post(`/progress/${id}`, { notes });
      setSaveMessage('Notes saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setSaveMessage('Failed to save notes.');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Toggle Complete
  const toggleComplete = async () => {
    const newState = !isCompleted;
    setIsCompleted(newState); // Optimistic UI update
    
    try {
      await API.post(`/progress/${id}`, { isCompleted: newState });
    } catch (err) {
      console.error(err);
      setIsCompleted(!newState); // Revert on failure
    }
  };

  if (isLoading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Loader2 className="animate-spin text-accent-primary" size={48} />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="page-container">
        <div className="alert-error">{error || 'Video not found'}</div>
        <Link to="/dashboard" className="btn btn-outline">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="page-container player-container">
      <div className="player-header">
        <Link to={`/subjects/${video.subjectId._id}`} className="back-link">
          <ChevronLeft size={20} /> Back to {video.subjectId.name}
        </Link>
      </div>

      <div className="player-layout">
        {/* Main Content Area */}
        <div className="player-main">
          {/* 16:9 Aspect Ratio Container for YouTube Embed */}
          <div className="video-wrapper glass">
            <iframe
              src={`https://www.youtube.com/embed/${video.youtubeVideoId}?rel=0&modestbranding=1`}
              title={video.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            ></iframe>
          </div>

          <div className="video-details glass mt-4">
            <div className="video-header-row">
              <h2>{video.title}</h2>
              <button 
                className={`btn ${isCompleted ? 'btn-success' : 'btn-outline'}`}
                onClick={toggleComplete}
              >
                {isCompleted ? (
                  <><CheckCircle size={18} /> Completed</>
                ) : (
                  <><Circle size={18} /> Mark as Complete</>
                )}
              </button>
            </div>
            <p className="video-description">{video.description}</p>
          </div>

          <div className="notes-section glass mt-4">
            <div className="notes-header">
              <h3>My Notes</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                {saveMessage && <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{saveMessage}</span>}
                <button className="btn btn-primary btn-sm" onClick={handleSaveNotes} disabled={isSaving}>
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} 
                  {isSaving ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
            <textarea
              className="notes-input"
              placeholder="Type your personal notes for this video here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            ></textarea>
          </div>
        </div>

        {/* Sidebar / Playlist Area */}
        <div className="player-sidebar">
          <div className="playlist-container glass">
            <h3>Course Videos</h3>
            <div className="playlist-items">
              {playlist.map((item, index) => {
                const isActive = item._id === id;
                return (
                  <Link to={`/video/${item._id}`} key={item._id} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className={`playlist-item ${isActive ? 'active' : ''}`}>
                      <div className="playlist-item-status">
                        {/* We don't have global completion state array hooked directly into this map yet, 
                            so we just show the index, or checkmark if it's the current one and it's done */}
                        {(isActive && isCompleted) ? (
                          <CheckCircle size={16} className="text-success" />
                        ) : (
                          <span className="index-number">{index + 1}</span>
                        )}
                      </div>
                      <div className="playlist-item-info">
                        <h4>{item.title}</h4>
                        <span>{Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
