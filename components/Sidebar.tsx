import React from 'react';
import type { Comment } from '../types';

interface SidebarProps {
  comments: Comment[];
  onCommentClick: (comment: Comment) => void;
  onDeleteComment: (id: string) => void;
  activeLoop: { id: string; startTime: number; endTime: number } | null;
}

const formatTime = (timeInSeconds: number): string => {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export const Sidebar: React.FC<SidebarProps> = ({ comments, onCommentClick, onDeleteComment, activeLoop }) => {
  return (
    <div className="bg-gray-900 text-white h-full flex flex-col">
      <h2 className="text-xl font-bold p-4 border-b border-gray-700">Comments</h2>
      {comments.length === 0 ? (
        <div className="flex-grow flex items-center justify-center text-gray-500 p-4 text-center">
            <p>Use the review controls below the player to add a comment.</p>
        </div>
      ) : (
        <ul className="flex-grow overflow-y-auto">
          {comments
            .slice() // Create a shallow copy to avoid mutating the original array
            .sort((a, b) => a.startTime - b.startTime)
            .map((comment) => (
            <li
              key={comment.id}
              className={`border-b border-gray-800 group transition-colors ${
                activeLoop && activeLoop.id === comment.id ? 'bg-blue-900/50' : ''
              }`}
            >
              <div 
                className="p-4 hover:bg-gray-700 cursor-pointer"
                onClick={() => onCommentClick(comment)}
              >
                <div className="flex justify-between items-center mb-1">
                    <span className="font-mono text-sm bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded">
                      {formatTime(comment.startTime)}
                      {comment.endTime && ` - ${formatTime(comment.endTime)}`}
                    </span>
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            onDeleteComment(comment.id);
                        }}
                        className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Delete comment"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                    </button>
                </div>
                <p className="text-gray-300">{comment.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};