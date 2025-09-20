import React from 'react';
import { BookmarkIcon, StartFlagIcon, EndFlagIcon, TrashIcon, ReviewIcon } from './icons';

interface ControlsProps {
  isReviewMode: boolean;
  selectionStart: number | null;
  onToggleReviewMode: () => void;
  onMarkStart: () => void;
  onMarkEnd: () => void;
  onClearMarks: () => void;
  onBookmark: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  isReviewMode,
  selectionStart,
  onToggleReviewMode,
  onMarkStart,
  onMarkEnd,
  onClearMarks,
  onBookmark,
}) => {
  const baseButtonClass = "flex items-center justify-center space-x-2 px-3 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900";
  const disabledButtonClass = "bg-gray-700 text-gray-500 cursor-not-allowed";
  const enabledButtonClass = "bg-gray-700 text-white hover:bg-gray-600";
  
  return (
    <div className="bg-gray-900 p-2 border-t border-gray-700 flex items-center justify-between space-x-2">
      <div className="flex items-center space-x-2">
        <button
          onClick={onBookmark}
          disabled={!isReviewMode}
          className={`${baseButtonClass} ${isReviewMode ? 'text-white bg-blue-600 hover:bg-blue-500 focus:ring-blue-500' : disabledButtonClass}`}
          aria-label="Add comment for selection"
          title="Add Comment"
        >
          <BookmarkIcon className="w-5 h-5" />
          <span className="hidden sm:inline">Comment</span>
        </button>
        <button
          onClick={onMarkStart}
          disabled={!isReviewMode}
          className={`${baseButtonClass} ${isReviewMode ? enabledButtonClass + ' focus:ring-gray-500' : disabledButtonClass}`}
          title="Mark Start Time"
        >
          <StartFlagIcon className="w-5 h-5" />
          <span className="hidden sm:inline">Start</span>
        </button>
        <button
          onClick={onMarkEnd}
          disabled={!isReviewMode || selectionStart === null}
          className={`${baseButtonClass} ${isReviewMode && selectionStart !== null ? enabledButtonClass + ' focus:ring-gray-500' : disabledButtonClass}`}
          title="Mark End Time"
        >
          <EndFlagIcon className="w-5 h-5" />
          <span className="hidden sm:inline">End</span>
        </button>
        <button
          onClick={onClearMarks}
          disabled={!isReviewMode || selectionStart === null}
          className={`${baseButtonClass} ${isReviewMode && selectionStart !== null ? 'text-red-400 hover:bg-red-500/20 focus:ring-red-500' : 'text-gray-600 cursor-not-allowed'}`}
          aria-label="Clear marks"
          title="Clear Marks"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
      </div>
      <button
        onClick={onToggleReviewMode}
        className={`${baseButtonClass} ${isReviewMode ? 'bg-green-600 hover:bg-green-500 focus:ring-green-500' : 'bg-gray-600 text-white hover:bg-gray-500 focus:ring-gray-500'}`}
        aria-pressed={isReviewMode}
        title="Toggle Review Mode"
      >
        <ReviewIcon className="w-5 h-5" />
        <span className="hidden sm:inline">{isReviewMode ? 'Reviewing' : 'Review'}</span>
      </button>
    </div>
  );
};
