import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PlayCircle, Clock, ChevronLeft, Loader2 } from 'lucide-react';
import API from '../api/axios';

const SubjectDetails = () => {
  const { id } = useParams();
  const [subject, setSubject] = useState(null);
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSubjectData = async () => {
      try {
        const [subjectRes, videosRes] = await Promise.all([
          API.get(`/subjects/${id}`),
          API.get(`/subjects/${id}/videos`)
        ]);

        setSubject(subjectRes.data.data);
        setVideos(videosRes.data.data);
      } catch (err) {
        console.error('Failed to fetch subject details:', err);
        setError('Failed to load course details.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubjectData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Loader2 className="animate-spin text-accent-primary" size={48} />
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="page-container">
        <div className="alert-error">{error || 'Subject not found'}</div>
        <Link to="/subjects" className="btn btn-outline">Back to Library</Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <Link to="/subjects" className="back-link" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
          <ChevronLeft size={20} /> Back to Library
        </Link>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', marginTop: '1rem' }}>
          <div className="glass" style={{ width: '200px', height: '120px', borderRadius: 'var(--radius-md)', background: `url(${subject.thumbnail}) center/cover` }}></div>
          <div>
            <h1 className="text-gradient">{subject.name}</h1>
            <p className="subtitle" style={{ maxWidth: '600px', marginTop: '0.5rem' }}>{subject.description}</p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><PlayCircle size={16} /> {videos.length} Videos</span>
            </div>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Course Playlist</h2>
        
        {videos.length === 0 ? (
          <div className="glass p-6 text-center" style={{ padding: '3rem', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ color: 'var(--text-secondary)' }}>No videos have been uploaded to this subject yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {videos.map((video, index) => (
              <Link 
                to={`/video/${video._id}`} 
                key={video._id} 
                className="glass" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1.5rem', 
                  padding: '1.5rem', 
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform var(--transition-fast)'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0)'}
              >
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '50%', 
                  background: 'rgba(59, 130, 246, 0.1)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: '#60a5fa',
                  fontWeight: 'bold'
                }}>
                  {index + 1}
                </div>
                
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{video.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{video.description}</p>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <Clock size={16} />
                  {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                </div>
                
                <div className="btn btn-primary btn-sm">
                  <PlayCircle size={16} /> Play
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubjectDetails;
