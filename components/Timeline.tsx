import React, { useRef, useState, useEffect, useCallback } from 'react';
import type { Comment } from '../types';

const formatTime = (timeInSeconds: number): string => {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

interface TimelineItemProps {
    comment: Comment;
    duration: number;
    timelineWidth: number;
    onUpdate: (id: string, newStart: number, newEnd?: number) => void;
    onClick: (comment: Comment) => void;
}

const TimelineItem: React.FC<TimelineItemProps> = ({ comment, duration, timelineWidth, onUpdate, onClick }) => {
    const handleMouseDown = useCallback((e: React.MouseEvent, type: 'move' | 'resize-start' | 'resize-end') => {
        e.preventDefault();
        e.stopPropagation();

        const startX = e.clientX;
        const initialStart = comment.startTime;
        const initialEnd = comment.endTime;
        
        const handleMouseMove = (moveEvent: MouseEvent) => {
            const currentX = moveEvent.clientX;
            const deltaX = currentX - startX;
            const deltaTime = (deltaX / timelineWidth) * duration;
            
            let newStart = comment.startTime;
            let newEnd = comment.endTime;

            if (type === 'move') {
                const rangeDuration = (initialEnd ?? initialStart) - initialStart;
                const proposedStart = initialStart + deltaTime;
                
                let finalStart = Math.max(0, proposedStart);
                if (finalStart + rangeDuration > duration) {
                    finalStart = duration - rangeDuration;
                }
                
                newStart = finalStart;
                if (newEnd !== undefined) {
                    newEnd = finalStart + rangeDuration;
                }
            } else if (type === 'resize-start') {
                newStart = Math.max(0, Math.min(initialStart + deltaTime, newEnd ?? duration));
            } else if (type === 'resize-end' && newEnd !== undefined) {
                newEnd = Math.min(duration, Math.max(initialEnd + deltaTime, newStart));
            }
            
            onUpdate(comment.id, newStart, newEnd);
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }, [comment, duration, timelineWidth, onUpdate]);

    const isRange = comment.endTime !== undefined;
    const startPercent = (comment.startTime / duration) * 100;
    const widthPercent = isRange ? ((comment.endTime - comment.startTime) / duration) * 100 : 0;

    return (
        <div
            className="absolute h-full flex items-center group z-20"
            style={{ left: `${startPercent}%`, width: isRange ? `${widthPercent}%` : '10px', marginLeft: isRange ? '0' : '-5px' }}
        >
            <div 
                className="relative h-full w-full"
                onMouseDown={(e) => handleMouseDown(e, 'move')}
            >
                {/* Visual Representation */}
                <div 
                    className={`h-full rounded-sm transition-colors ${isRange ? 'bg-yellow-500/50 hover:bg-yellow-500/70 cursor-move' : 'bg-yellow-500 w-1 mx-auto cursor-pointer'}`}
                    onClick={(e) => { e.stopPropagation(); onClick(comment); }}
                />

                {/* Resize Handles for Ranges */}
                {isRange && (
                    <>
                        <div 
                            className="absolute left-0 top-0 h-full w-2 cursor-ew-resize"
                            onMouseDown={(e) => handleMouseDown(e, 'resize-start')}
                        />
                        <div 
                            className="absolute right-0 top-0 h-full w-2 cursor-ew-resize"
                            onMouseDown={(e) => handleMouseDown(e, 'resize-end')}
                        />
                    </>
                )}

                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-max max-w-xs bg-gray-900 border border-gray-600 text-white text-xs p-2 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                    <p className="font-mono text-blue-300">{formatTime(comment.startTime)}{isRange && ` - ${formatTime(comment.endTime ?? 0)}`}</p>
                    <p className="whitespace-normal">{comment.text}</p>
                </div>
            </div>
        </div>
    );
}

interface TimelineProps {
  comments: Comment[];
  duration: number;
  currentTime: number;
  onUpdateComment: (id: string, newStart: number, newEnd?: number) => void;
  onCommentClick: (comment: Comment) => void;
}

export const Timeline: React.FC<TimelineProps> = ({ comments, duration, currentTime, onUpdateComment, onCommentClick }) => {
    const timelineRef = useRef<HTMLDivElement>(null);
    const [timelineWidth, setTimelineWidth] = useState(0);

    useEffect(() => {
        const observer = new ResizeObserver(entries => {
            if (entries[0]) {
                setTimelineWidth(entries[0].contentRect.width);
            }
        });

        if (timelineRef.current) {
            observer.observe(timelineRef.current);
        }

        return () => {
            if (timelineRef.current) {
                // eslint-disable-next-line react-hooks/exhaustive-deps
                observer.unobserve(timelineRef.current);
            }
        };
    }, []);

    const playheadPosition = duration > 0 ? (currentTime / duration) * 100 : 0;
    
    // Sort comments to ensure proper layering if they overlap
    const sortedComments = [...comments].sort((a,b) => a.startTime - b.startTime);

    return (
        <div className="bg-gray-900 border-t border-gray-700 p-3">
            <div className="w-full h-6 bg-gray-700 rounded-md relative" ref={timelineRef}>
                {/* Playhead */}
                <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 pointer-events-none"
                    style={{ left: `${playheadPosition}%` }}
                >
                    <div className="absolute -top-1.5 -left-1.5 w-4 h-4 bg-red-500 rounded-full"/>
                </div>

                {/* Comment Markers */}
                {timelineWidth > 0 && sortedComments.map(comment => (
                    <TimelineItem
                        key={comment.id}
                        comment={comment}
                        duration={duration}
                        timelineWidth={timelineWidth}
                        onUpdate={onUpdateComment}
                        onClick={onCommentClick}
                    />
                ))}
            </div>
        </div>
    );
};