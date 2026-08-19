import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({ rows = 5, columns = 7 }) => {
  return (
    <div id="table-skeleton-loader" className="w-full animate-pulse divide-y divide-slate-100">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="flex items-center gap-4 px-6 py-4">
          {Array.from({ length: columns }).map((_, cIdx) => (
            <div
              key={cIdx}
              className={`h-4 bg-slate-200 rounded-md ${
                cIdx === 0
                  ? 'w-28'
                  : cIdx === 1
                  ? 'w-36'
                  : cIdx === 2
                  ? 'w-20'
                  : cIdx === columns - 1
                  ? 'w-24 ml-auto'
                  : 'w-24'
              }`}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-4 bg-slate-200 rounded-md w-28" />
        <div className="w-9 h-9 bg-slate-100 rounded-xl" />
      </div>
      <div className="h-8 bg-slate-200 rounded-md w-40" />
      <div className="h-3 bg-slate-100 rounded-md w-32" />
    </div>
  );
};

export const DetailSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 bg-slate-200 rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="h-64 bg-slate-200 rounded-2xl" />
        <div className="lg:col-span-2 h-64 bg-slate-200 rounded-2xl" />
      </div>
      <div className="h-96 bg-slate-200 rounded-2xl" />
    </div>
  );
};
