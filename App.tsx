import React, { useState, useEffect, useRef } from 'react';
import { VideoPlayer } from './components/VideoPlayer';
import { Sidebar } from './components/Sidebar';
import { CommentModal } from './components/CommentModal';
import { Controls } from './components/Controls';
import { Timeline } from './components/Timeline';
import type { Comment } from './types';

const VIDEO_STORAGE_KEY = 'video-editor-video';
const COMMENTS_STORAGE_KEY = 'video-editor-comments';
const MAX_FILE_SIZE_MB = 20;

export default function App() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newCommentTime, setNewCommentTime] = useState<{startTime: number; endTime?: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [isReviewMode, setIsReviewMode] = useState<boolean>(false);
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [activeLoop, setActiveLoop] = useState<{ id: string, startTime: number; endTime: number } | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedVideo = localStorage.getItem(VIDEO_STORAGE_KEY);
      const savedComments = localStorage.getItem(COMMENTS_STORAGE_KEY);
      if (savedVideo) {
        setVideoSrc(savedVideo);
      }
      if (savedComments) {
        const parsedComments = JSON.parse(savedComments).map((c: any) => ({
            id: c.id,
            startTime: c.startTime ?? c.time,
            endTime: c.endTime,
            text: c.text,
        })).filter((c: Comment) => c.startTime !== undefined && c.text);
        setComments(parsedComments);
      }
    } catch (e) {
      console.error("Failed to load data from localStorage", e);
      setError("Could not load saved data. It might be corrupted.");
      localStorage.removeItem(VIDEO_STORAGE_KEY);
      localStorage.removeItem(COMMENTS_STORAGE_KEY);
    }
  }, []);
  
  useEffect(() => {
    const video = videoRef.current;
    if (video && activeLoop && video.currentTime >= activeLoop.endTime) {
      video.currentTime = activeLoop.startTime;
    }
  }, [currentTime, activeLoop]);


  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setError(`File is too large. Please select a video under ${MAX_FILE_SIZE_MB} MB.`);
        return;
      }
      setError(null);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
            try {
                localStorage.setItem(VIDEO_STORAGE_KEY, result);
                setVideoSrc(result);
                setComments([]);
                localStorage.removeItem(COMMENTS_STORAGE_KEY);
                setCurrentTime(0);
                setDuration(0);
                setActiveLoop(null);
            } catch (storageError) {
                setError(`Could not save video. Storage might be full.`);
                console.error("LocalStorage save error:", storageError);
            }
        }
      };
      reader.onerror = () => {
        setError("Failed to read the video file.");
      }
      reader.readAsDataURL(file);
    }
  };
  
  const handleBookmark = () => {
    if (videoRef.current) {
        videoRef.current.pause();
        if (selectionStart !== null) {
            const start = Math.min(selectionStart, selectionEnd ?? videoRef.current.currentTime);
            const end = Math.max(selectionStart, selectionEnd ?? videoRef.current.currentTime);
            setNewCommentTime(start === end ? { startTime: start } : { startTime: start, endTime: end });
        } else {
            setNewCommentTime({ startTime: videoRef.current.currentTime });
        }
        setIsModalOpen(true);
    }
  };

  const handleSaveComment = (text: string) => {
    if (!newCommentTime) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      ...newCommentTime,
      text,
    };
    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(updatedComments));
    setIsModalOpen(false);
    setNewCommentTime(null);
    handleClearMarks();
  };

  const handleCommentClick = (comment: Comment) => {
    if (videoRef.current) {
      videoRef.current.currentTime = comment.startTime;
      setCurrentTime(comment.startTime);
      if (comment.endTime) {
        setActiveLoop({ startTime: comment.startTime, endTime: comment.endTime, id: comment.id });
      } else {
        setActiveLoop(null);
      }
      videoRef.current.play();
    }
  };
  
  const handleSeek = (time: number) => {
    setCurrentTime(time);
    setActiveLoop(null);
  };

  const handleUpdateComment = (id: string, newStartTime: number, newEndTime?: number) => {
    if (activeLoop && activeLoop.id === id) {
        if (newEndTime !== undefined) {
            setActiveLoop({ ...activeLoop, startTime: newStartTime, endTime: newEndTime });
        } else {
            setActiveLoop(null);
        }
    }
      
    const updatedComments = comments.map(c => {
        if (c.id === id) {
            const updatedComment = { ...c, startTime: newStartTime };
            if (newEndTime !== undefined) {
                (updatedComment as Comment).endTime = newEndTime;
            } else {
                delete (updatedComment as Partial<Comment>).endTime;
            }
            return updatedComment;
        }
        return c;
    });
    setComments(updatedComments);
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(updatedComments));
  };


  const handleDeleteComment = (id: string) => {
    if (activeLoop && activeLoop.id === id) {
        setActiveLoop(null);
    }
    const updatedComments = comments.filter(c => c.id !== id);
    setComments(updatedComments);
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(updatedComments));
  };
  
  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleClearMarks = () => {
    setSelectionStart(null);
    setSelectionEnd(null);
    setActiveLoop(null);
  };
  
  const handleToggleReviewMode = () => {
      const newMode = !isReviewMode;
      setIsReviewMode(newMode);
      if (!newMode) {
          handleClearMarks();
      }
  };

  const handleMarkStart = () => {
      if(videoRef.current) {
          setSelectionStart(videoRef.current.currentTime);
          setSelectionEnd(null);
      }
  };

  const handleMarkEnd = () => {
      if(videoRef.current && selectionStart !== null && videoRef.current.currentTime > selectionStart) {
          setSelectionEnd(videoRef.current.currentTime);
      }
  };
  
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
        setDuration(videoRef.current.duration);
    }
  };

  return (
    <div className="bg-gray-800 text-white h-screen w-screen overflow-hidden flex flex-col">
       {error && (
        <div className="bg-red-500 text-white p-3 text-center">
          {error} <button onClick={() => setError(null)} className="font-bold ml-4">Dismiss</button>
        </div>
      )}
      <div className="flex flex-1 min-h-0">
        <main className="flex-grow bg-black flex items-center justify-center flex-col">
          {videoSrc ? (
            <div className="w-full h-full flex flex-col">
              <div className="flex-grow relative">
                <VideoPlayer 
                    src={videoSrc} 
                    videoRef={videoRef} 
                    selectionStart={selectionStart}
                    selectionEnd={selectionEnd}
                    currentTime={currentTime}
                    duration={duration}
                    onTimeUpdate={setCurrentTime}
                    onLoadedMetadata={handleLoadedMetadata}
                    onSeek={handleSeek}
                />
              </div>
              <Controls 
                isReviewMode={isReviewMode}
                selectionStart={selectionStart}
                onToggleReviewMode={handleToggleReviewMode}
                onMarkStart={handleMarkStart}
                onMarkEnd={handleMarkEnd}
                onClearMarks={handleClearMarks}
                onBookmark={handleBookmark}
              />
              {duration > 0 && (
                 <Timeline
                    comments={comments}
                    duration={duration}
                    currentTime={currentTime}
                    onUpdateComment={handleUpdateComment}
                    onCommentClick={handleCommentClick}
                />
              )}
            </div>
          ) : (
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-4">Video Comment Editor</h1>
              <p className="text-gray-400 mb-6">Upload a video to start adding timestamped comments.</p>
              <button 
                onClick={triggerFileUpload}
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-500 transition-colors"
              >
                Upload Video
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="video/*" 
                className="hidden" 
              />
            </div>
          )}
        </main>
        <aside className="w-full md:w-1/3 lg:w-1/4 xl:w-1/5 flex-shrink-0 border-l border-gray-700">
          <Sidebar 
            comments={comments} 
            onCommentClick={handleCommentClick}
            onDeleteComment={handleDeleteComment}
            activeLoop={activeLoop}
          />
        </aside>
      </div>
      <CommentModal 
        isOpen={isModalOpen && newCommentTime !== null}
        onClose={() => {setIsModalOpen(false); setNewCommentTime(null);}}
        onSave={handleSaveComment}
        startTime={newCommentTime?.startTime ?? 0}
        endTime={newCommentTime?.endTime}
      />
    </div>
  );
}