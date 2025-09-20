import React, { useState, useEffect } from 'react';

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (commentText: string) => void;
  startTime: number;
  endTime?: number;
}

const formatTime = (timeInSeconds: number): string => {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export const CommentModal: React.FC<CommentModalProps> = ({ isOpen, onClose, onSave, startTime, endTime }) => {
  const [comment, setComment] = useState('');
  
  useEffect(() => {
    if (isOpen) {
      setComment('');
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }
  
  const handleSave = () => {
    if(comment.trim()) {
        onSave(comment);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md shadow-xl">
        <h2 className="text-xl font-bold text-white mb-2">Add Comment</h2>
        <p className="text-gray-400 mb-4">
          At timestamp: 
          <span className="font-mono bg-gray-700 px-2 py-1 rounded ml-2">
            {formatTime(startTime)}
            {endTime && ` - ${formatTime(endTime)}`}
          </span>
        </p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write your note here..."
          className="w-full h-32 p-3 bg-gray-900 text-white rounded-md border border-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
        ></textarea>
        <div className="flex justify-end mt-4 space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
            disabled={!comment.trim()}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};
