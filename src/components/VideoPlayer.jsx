import { useState, useRef, useEffect } from 'react';
import Hls from 'hls.js';
import './VideoPlayer.css';

const VideoPlayer = ({ video, isActive, onLikeUpdate, onCommentUpdate }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Default to muted for autoplay
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [likes, setLikes] = useState(video.likesCount);
  const [isLiked, setIsLiked] = useState(false);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commentsCount, setCommentsCount] = useState(video.commentsCount);

  const fetchComments = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/videos/${video.id}/comments`);
      const data = await response.json();
      setComments(data);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    }
  };

  const toggleComments = (e) => {
    e.stopPropagation();
    if (!showComments) {
      fetchComments();
    }
    setShowComments(!showComments);
  };

  const handleCommentSubmit = async () => {
    if (!newComment.trim()) return;

    const tempComment = {
      id: Date.now(),
      text: newComment,
      userName: 'You',
      createdAt: new Date().toISOString()
    };
    setComments([tempComment, ...comments]);
    const textToPost = newComment;
    setNewComment('');

    try {
      const response = await fetch('http://localhost:5000/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: video.id,
          text: textToPost,
          userName: 'You'
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to post comment');
      }
      
      setCommentsCount(prev => {
        const newCount = prev + 1;
        if (onCommentUpdate) {
          onCommentUpdate(video.id, newCount);
        }
        return newCount;
      });
      fetchComments();
    } catch (error) {
      console.error('Failed to post comment:', error);
    }
  };

  // Initialize HLS or set source
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    let hls;

    if (video.videoUrl.endsWith('.m3u8')) {
      if (Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(video.videoUrl);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (isActive) {
            videoEl.play().catch(e => console.log("Autoplay prevented", e));
          }
        });
      } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        // Native support (Safari)
        videoEl.src = video.videoUrl;
      }
    } else {
      // Fallback for MP4
      videoEl.src = video.videoUrl;
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [video.videoUrl]);

  // Handle Play/Pause
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (isActive) {
      const playPromise = videoEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch((error) => {
            console.log('Play prevented or pending:', error.message);
            setIsPlaying(false);
          });
      }
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  }, [isActive]);

  const handlePlayPause = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (isPlaying) {
      videoEl.pause();
      setIsPlaying(false);
    } else {
      videoEl.play();
      setIsPlaying(true);
    }
  };

  const handleMuteUnmute = (e) => {
    e.stopPropagation(); // Prevent play/pause trigger
    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.muted = !videoEl.muted;
    setIsMuted(videoEl.muted);
  };

  const handleTimeUpdate = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const progress = (videoEl.currentTime / videoEl.duration) * 100;
    setProgress(progress);
  };

  const handleLoadedData = () => {
    setIsLoading(false);
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    
    // Optimistic UI Update
    const newLikedStatus = !isLiked;
    setIsLiked(newLikedStatus);
    
    const newLikes = newLikedStatus ? likes + 1 : likes - 1;
    setLikes(newLikes);
    
    // Update parent state (App.jsx)
    if (onLikeUpdate) {
      onLikeUpdate(video.id, newLikes);
    }
    
    if (newLikedStatus) {
      setShowHeartAnimation(true);
      setTimeout(() => setShowHeartAnimation(false), 1000);
    }

    // API Call
    try {
      await fetch('http://localhost:5000/api/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: video.id, userId: 'user_123' })
      });
    } catch (error) {
      console.error('Failed to sync like with backend:', error);
      // Revert on failure in a strict app, but for demo we can leave it
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    
    // API Call
    try {
      await fetch('http://localhost:5000/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: video.id, platform: 'copy_link' })
      });
      alert('Link copied to clipboard! (Simulated)');
    } catch (error) {
      console.error('Failed to track share:', error);
    }
  };

  return (
    <div className="video-player-container" onClick={handlePlayPause}>
      {/* Video Element */}
      <video
        ref={videoRef}
        poster={video.thumbnailUrl}
        loop
        muted={isMuted}
        onTimeUpdate={handleTimeUpdate}
        onLoadedData={handleLoadedData}
        className="video-element"
        playsInline
      />

      {/* Loading Spinner */}
      {isLoading && (
        <div className="video-spinner">
          <div className="spinner"></div>
        </div>
      )}

      {/* Double Tap Heart Animation */}
      {showHeartAnimation && (
        <div className="center-heart-animation">
          <svg viewBox="0 0 24 24" width="100" height="100" fill="#ff0055">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.58 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.42 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
      )}

      {/* Play/Pause Overlay Icon (shows briefly on change) */}
      {!isPlaying && !isLoading && (
        <div className="play-pause-overlay">
          <svg viewBox="0 0 24 24" width="50" height="50" fill="white">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
      )}

      {/* Controls and Info */}
      <div className="video-controls-overlay" onClick={e => e.stopPropagation()}>
        {/* Mute Button */}
        <button className="mute-btn" onClick={handleMuteUnmute}>
          {isMuted ? (
            <svg viewBox="0 0 24 24" width="24" height="24" fill="white">
              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="24" height="24" fill="white">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.03zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
            </svg>
          )}
        </button>

        {/* Interaction Sidebar */}
        <div className="interaction-sidebar">
          <div className="action-item" onClick={handleLike}>
            <div className={`action-icon ${isLiked ? 'liked' : ''}`}>
              <svg viewBox="0 0 24 24" width="28" height="28" fill={isLiked ? '#ff0055' : 'white'}>
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.58 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.42 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </div>
            <span>{likes}</span>
          </div>

          <div className="action-item" onClick={toggleComments}>
            <div className="action-icon">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
                <path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18zM18 14H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
              </svg>
            </div>
            <span>{commentsCount}</span>
          </div>

          <div className="action-item" onClick={handleShare}>
            <div className="action-icon">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
                <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
              </svg>
            </div>
            <span>{video.sharesCount}</span>
          </div>
        </div>

        {/* Video Info Bottom */}
        <div className="video-info-bottom">
          <h3>@{video.title.replace(/\s+/g, '').toLowerCase()}</h3>
          <p>{video.description}</p>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* Comments Panel */}
      {showComments && (
        <div className="comments-panel" onClick={e => e.stopPropagation()}>
          <div className="comments-header">
            <h3>Comments</h3>
            <button className="close-comments" onClick={toggleComments}>×</button>
          </div>
          <div className="comments-list">
            {comments.length === 0 ? (
              <div className="no-comments">No comments yet. Be the first!</div>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-user">@{comment.userName}</div>
                  <div className="comment-text">{comment.text}</div>
                </div>
              ))
            )}
          </div>
          <div className="comment-input-area">
            <input 
              type="text" 
              placeholder="Add a comment..." 
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleCommentSubmit()}
            />
            <button onClick={handleCommentSubmit} disabled={!newComment.trim()}>Post</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
