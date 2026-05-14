import { useState, useEffect } from 'react';
import VideoCarousel from './components/VideoCarousel';
import VideoModal from './components/VideoModal';
import './App.css';

function App() {
  const [videos, setVideos] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/videos');
        if (!response.ok) {
          throw new Error('Failed to fetch videos');
        }
        const data = await response.ok ? await response.json() : [];
        setVideos(data);
      } catch (err) {
        console.error('Fetch error, using mock fallback:', err);
        // Fallback to a few mock items if fetch fails completely
        // In a real app, this would be handled by the backend fallback we built
        // but if the backend server isn't running at all, we do a client-side fallback.
        setError('Could not connect to backend. Showing local demo data.');
        setVideos([
          {
            id: 1,
            title: 'Trending Style 1',
            description: 'Check out this amazing fashion style #1',
            videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            thumbnailUrl: 'https://picsum.photos/200/300?random=1',
            likesCount: 120,
            sharesCount: 15,
            commentsCount: 5
          },
          {
            id: 2,
            title: 'Trending Style 2',
            description: 'Check out this amazing fashion style #2',
            videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
            thumbnailUrl: 'https://picsum.photos/200/300?random=2',
            likesCount: 250,
            sharesCount: 30,
            commentsCount: 12
          },
          {
            id: 3,
            title: 'Trending Style 3',
            description: 'Check out this amazing fashion style #3',
            videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            thumbnailUrl: 'https://picsum.photos/200/300?random=3',
            likesCount: 85,
            sharesCount: 5,
            commentsCount: 2
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  const handleVideoClick = (video) => {
    setActiveVideo(video);
  };

  const handleCloseModal = () => {
    setActiveVideo(null);
  };

  const handleLikeUpdate = (videoId, newLikesCount) => {
    setVideos(prevVideos => 
      prevVideos.map(v => 
        v.id === videoId ? { ...v, likesCount: newLikesCount } : v
      )
    );
  };

  const handleCommentUpdate = (videoId, newCommentsCount) => {
    setVideos(prevVideos => 
      prevVideos.map(v => 
        v.id === videoId ? { ...v, commentsCount: newCommentsCount } : v
      )
    );
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1><span className="gradient-text">Socially Approved</span></h1>
        <p>Swipe, watch, and shop the latest trends</p>
        {error && <div className="error-message">{error}</div>}
      </header>

      <main>
        {loading ? (
          <div className="loading-spinner">Loading videos...</div>
        ) : (
          <VideoCarousel videos={videos} onVideoClick={handleVideoClick} />
        )}
      </main>

      {activeVideo && (
        <VideoModal 
          videos={videos} 
          initialVideo={activeVideo} 
          onClose={handleCloseModal} 
          onLikeUpdate={handleLikeUpdate}
          onCommentUpdate={handleCommentUpdate}
        />
      )}
    </div>
  );
}

export default App;
