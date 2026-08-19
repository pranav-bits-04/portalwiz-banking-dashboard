import React from 'react';
import { Search, X, Filter, RotateCcw } from 'lucide-react';

interface Props {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  onClearFilters: () => void;
  totalResults?: number;
  isLoading?: boolean;
}

export const SearchFilterBar: React.FC<Props> = ({
  searchTerm,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedStatus,
  onStatusChange,
  onClearFilters,
  totalResults,
  isLoading = false,
}) => {
  const hasActiveFilters = searchTerm.trim() !== '' || selectedType !== 'All' || selectedStatus !== 'All';

  return (
    <div id="search-filter-bar" className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs mb-6 space-y-3.5">
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search input with Debounce feedback */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            id="account-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by customer name, account number, branch, email, or mobile..."
            className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          />
          {searchTerm && (
            <button
              id="clear-search-input-btn"
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Account Type Filter */}
          <div className="relative min-w-[140px]">
            <select
              id="account-type-select-filter"
              value={selectedType}
              onChange={(e) => onTypeChange(e.target.value)}
              className="w-full appearance-none pl-3 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="Savings">Savings</option>
              <option value="Current">Current</option>
              <option value="Salary">Salary</option>
            </select>
            <Filter className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative min-w-[130px]">
            <select
              id="account-status-select-filter"
              value={selectedStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full appearance-none pl-3 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <Filter className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button
              id="clear-all-filters-btn"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-xl transition-colors cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Filter Badges & Count Feedback */}
      <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-slate-600">Active Filters:</span>
          {!hasActiveFilters && <span className="text-slate-400 italic">None (showing all records)</span>}

          {searchTerm && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md border border-blue-100">
              Keyword: <strong className="font-medium">{searchTerm}</strong>
              <button onClick={() => onSearchChange('')} className="hover:text-blue-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedType !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md border border-indigo-100">
              Type: <strong className="font-medium">{selectedType}</strong>
              <button onClick={() => onTypeChange('All')} className="hover:text-indigo-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedStatus !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100">
              Status: <strong className="font-medium">{selectedStatus}</strong>
              <button onClick={() => onStatusChange('All')} className="hover:text-emerald-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>

        <div className="font-medium text-slate-600 mt-1 sm:mt-0">
          {isLoading ? (
            <span className="inline-flex items-center gap-1.5 text-blue-600">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
              Searching & filtering...
            </span>
          ) : totalResults !== undefined ? (
            <span>Showing {totalResults} {totalResults === 1 ? 'record' : 'records'}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
};
