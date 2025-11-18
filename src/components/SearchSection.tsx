import React from 'react';
import Spinner from './Spinner';

interface SearchSectionProps {
  query: string;
  setQuery: (query: string) => void;
  isLoadingSearch: boolean;
  handleSearch: (e: React.FormEvent, newQuery?: string) => void;
  suggestedQueries: string[];
  searchHistory: string[];
  handleClearSearchHistory: () => void;
}

const SearchSection: React.FC<SearchSectionProps> = ({
  query,
  setQuery,
  isLoadingSearch,
  handleSearch,
  suggestedQueries,
  searchHistory,
  handleClearSearchHistory
}) => {
  return (
    <div className="p-4 md:p-6 bg-slate-800/50 rounded-lg border border-slate-700">
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., 'rare complication of metformin'"
          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-sky-500 focus:outline-none transition-shadow"
          disabled={isLoadingSearch}
          aria-label="Search for medical case reports"
        />
        <button
          type="submit"
          disabled={isLoadingSearch || !query.trim()}
          className="flex items-center justify-center px-6 py-2 bg-sky-600 text-white font-semibold rounded-md hover:bg-sky-700 disabled:bg-sky-800 disabled:cursor-not-allowed transition-colors"
        >
          {isLoadingSearch ? <Spinner size="sm" /> : 'Search'}
        </button>
      </form>
       {suggestedQueries.length > 0 && (
        <div className="mt-4">
            <h3 className="text-sm font-semibold text-slate-400 mb-2">Related searches:</h3>
            <div className="flex flex-wrap gap-2">
                {suggestedQueries.map((sq, i) => (
                    <button 
                        key={i} 
                        onClick={(e) => handleSearch(e, sq)}
                        className="px-3 py-1 text-sm bg-slate-700 hover:bg-slate-600 rounded-full text-sky-300 transition-colors"
                    >
                        {sq}
                    </button>
                ))}
            </div>
        </div>
      )}
      {searchHistory.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-700/50">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"/><path d="M13 7h-2v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
                    Recent searches
                </h3>
                <button
                    onClick={handleClearSearchHistory}
                    className="text-xs text-slate-500 hover:text-sky-400 transition-colors flex items-center gap-1 p-1 rounded-md"
                    title="Clear search history"
                    aria-label="Clear search history"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    Clear
                </button>
            </div>
            <div className="flex flex-wrap gap-2">
                {searchHistory.map((sh, i) => (
                    <button 
                        key={i} 
                        onClick={(e) => handleSearch(e, sh)}
                        className="px-3 py-1 text-sm bg-slate-700 hover:bg-slate-600 rounded-full text-slate-300 transition-colors"
                    >
                        {sh}
                    </button>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default SearchSection;
