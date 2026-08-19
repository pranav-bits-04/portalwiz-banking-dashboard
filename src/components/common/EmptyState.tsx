import React from 'react';
import { LucideIcon, FolderSearch, RefreshCw } from 'lucide-react';

interface Props {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  isError?: boolean;
}

export const EmptyState: React.FC<Props> = ({
  icon: Icon = FolderSearch,
  title,
  description,
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  isError = false,
}) => {
  return (
    <div id="empty-state-view" className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300">
      <div
        className={`w-16 h-16 mb-4 rounded-2xl flex items-center justify-center ${
          isError ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
        }`}
      >
        <Icon className="w-8 h-8 stroke-[1.5]" />
      </div>

      <h3 className="text-base font-semibold text-slate-900 mb-1.5">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">{description}</p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {actionText && onAction && (
          <button
            id="empty-state-primary-action-btn"
            onClick={onAction}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-xs cursor-pointer ${
              isError
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/10'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/10'
            }`}
          >
            {isError && <RefreshCw className="w-4 h-4" />}
            {actionText}
          </button>
        )}

        {secondaryActionText && onSecondaryAction && (
          <button
            id="empty-state-secondary-action-btn"
            onClick={onSecondaryAction}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            {secondaryActionText}
          </button>
        )}
      </div>
    </div>
  );
};
