import React from 'react';

const SkeletonCard: React.FC = () => {
  return (
    <div className="bg-slate-800 rounded-lg p-4 border-2 border-slate-700 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1 pr-4 space-y-3">
          <div className="h-5 bg-slate-700 rounded w-3/4"></div>
          <div className="h-4 bg-slate-700 rounded w-1/2"></div>
          <div className="h-4 bg-slate-700 rounded w-1/4"></div>
        </div>
        <div className="flex-shrink-0">
          <div className="h-5 w-5 bg-slate-700 rounded"></div>
        </div>
      </div>
      <div className="space-y-2 mt-4">
        <div className="h-4 bg-slate-700 rounded"></div>
        <div className="h-4 bg-slate-700 rounded"></div>
        <div className="h-4 bg-slate-700 rounded w-5/6"></div>
      </div>
    </div>
  );
};

export default SkeletonCard;