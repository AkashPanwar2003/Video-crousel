import { useState, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Virtual, Navigation, Keyboard } from 'swiper/modules';
import VideoPlayer from './VideoPlayer';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/virtual';
import './VideoModal.css';

const VideoModal = ({ videos, initialVideo, onClose, onLikeUpdate, onCommentUpdate }) => {
  const [activeVideoId, setActiveVideoId] = useState(initialVideo.id);
  const swiperRef = useRef(null);

  // Find the index of the initial video
  const initialIndex = videos.findIndex(v => v.id === initialVideo.id);

  const handleSlideChange = (swiper) => {
    const currentVideo = videos[swiper.activeIndex];
    if (currentVideo) {
      setActiveVideoId(currentVideo.id);
    }
  };

  return (
    <div className="modal-overlay">
      <button className="close-btn" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
        </svg>
      </button>

      <div className="modal-content">
        <Swiper
          modules={[Virtual, Navigation, Keyboard]}
          direction="vertical"
          slidesPerView={1}
          spaceBetween={0}
          initialSlide={initialIndex}
          onSlideChange={handleSlideChange}
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          virtual
          keyboard={{ enabled: true }}
          className="reels-swiper"
        >
          {videos.map((video, index) => (
            <SwiperSlide key={video.id} virtualIndex={index}>
              <div className="reel-slide">
                <VideoPlayer 
                  video={video} 
                  isActive={video.id === activeVideoId}
                  onLikeUpdate={onLikeUpdate}
                  onCommentUpdate={onCommentUpdate}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

export default VideoModal;
