import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Virtual } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/virtual';
import './VideoCarousel.css';

const VideoCarousel = ({ videos, onVideoClick }) => {
  return (
    <div className="video-carousel-container">
      <h2>Featured Videos</h2>
      <Swiper
        modules={[Navigation, Virtual]}
        spaceBetween={16}
        slidesPerView={2.5}
        navigation
        virtual
        breakpoints={{
          640: {
            slidesPerView: 3.5,
            spaceBetween: 20,
          },
          768: {
            slidesPerView: 4.5,
            spaceBetween: 24,
          },
          1024: {
            slidesPerView: 5.5,
            spaceBetween: 24,
          },
        }}
        className="mySwiper"
      >
        {videos.map((video, index) => (
          <SwiperSlide key={video.id} virtualIndex={index} onClick={() => onVideoClick(video)}>
            <div className="video-card">
              <div className="thumbnail-container">
                <img 
                  src={video.thumbnailUrl} 
                  alt={video.title}
                  className="thumbnail"
                  loading="lazy"
                />
                <div className="play-icon-overlay">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
                <div className="likes-badge">
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.58 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.42 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                  <span>{video.likesCount}</span>
                </div>
              </div>
              <div className="video-info">
                <h3>{video.title}</h3>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default VideoCarousel;
