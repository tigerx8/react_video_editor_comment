import React, { useState, useEffect, useRef } from 'react';
import { PlayIcon, PauseIcon } from './icons';

interface VideoPlayerProps {
  src: string;
  videoRef: React.RefObject<HTMLVideoElement>;
  selectionStart: number | null;
  selectionEnd: number | null;
  currentTime: number;
  duration: number;
  onTimeUpdate: (time: number) => void;
  onLoadedMetadata: () => void;
  onSeek: (time: number) => void;
}

const formatTime = (timeInSeconds: number): string => {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
    src, 
    videoRef, 
    selectionStart, 
    selectionEnd, 
    currentTime, 
    duration,
    onTimeUpdate,
    onLoadedMetadata,
    onSeek,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(true);
  const controlsTimeoutRef = useRef<number | null>(null);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const time = Number(e.target.value);
      videoRef.current.currentTime = time;
      onSeek(time);
    }
  };
  
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };
  
  useEffect(() => {
    const video = videoRef.current;
    
    const handleTimeUpdateEvent = () => {
        if (video) onTimeUpdate(video.currentTime);
    };

    if (video) {
        video.addEventListener('timeupdate', handleTimeUpdateEvent);
        video.addEventListener('loadedmetadata', onLoadedMetadata);
        video.addEventListener('play', () => setIsPlaying(true));
        video.addEventListener('pause', () => setIsPlaying(false));
    }
    return () => {
        if (video) {
            video.removeEventListener('timeupdate', handleTimeUpdateEvent);
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            video.removeEventListener('play', () => setIsPlaying(true));
            video.removeEventListener('pause', () => setIsPlaying(false));
        }
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
        }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoRef, onTimeUpdate, onLoadedMetadata]);

  return (
    <div 
        className="relative w-full h-full bg-black flex items-center justify-center group"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { if(isPlaying) setShowControls(false); }}
    >
      <video
        ref={videoRef}
        src={src}
        className="max-w-full max-h-full"
        onClick={handlePlayPause}
      />
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className="flex items-center space-x-4 text-white">
          <button onClick={handlePlayPause} className="focus:outline-none">
            {isPlaying ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
          </button>
          
          <span className="text-sm font-mono">{formatTime(currentTime)}</span>
          
          <div className="relative w-full flex-grow flex items-center">
            {duration > 0 && selectionStart !== null && (
              <div 
                className="absolute h-1.5 bg-cyan-400/70 rounded-lg pointer-events-none z-10"
                style={{ 
                  left: `${(selectionStart / duration) * 100}%`, 
                  width: `${Math.max(0, ((selectionEnd ?? currentTime) - selectionStart) / duration) * 100}%`
                }}
              />
            )}
            <input
              type="range"
              min="0"
              max={duration}
              value={currentTime}
              onChange={handleSeek}
              className="relative w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-red-500"
            />
          </div>

          <span className="text-sm font-mono">{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
};