import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Article } from './types';
import { searchArticles, generateManuscript, suggestRelatedQueries } from './services/geminiService';

import Header from './components/Header';
import SearchSection from './components/SearchSection';
import ResultsPanel from './components/ResultsPanel';
import ManuscriptWorkspace from './components/ManuscriptWorkspace';

const MAX_HISTORY_LENGTH = 5;
const HISTORY_STORAGE_KEY = 'caseprints-com-search-history';

const App: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [suggestedQueries, setSuggestedQueries] = useState<string[]>([]);
  const [selectedArticleIds, setSelectedArticleIds] = useState<Set<string>>(new Set());
  const [manuscript, setManuscript] = useState<string>('');
  const [isLoadingSearch, setIsLoadingSearch] = useState<boolean>(false);
  const [isLoadingManuscript, setIsLoadingManuscript] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [initialSearch, setInitialSearch] = useState<boolean>(true);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (storedHistory) {
        setSearchHistory(JSON.parse(storedHistory));
      }
    } catch (err) {
      console.error("Failed to load search history:", err);
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  }, []);

  const selectedArticles = useMemo(() => {
    return articles.filter(article => selectedArticleIds.has(article.id));
  }, [articles, selectedArticleIds]);

  const updateSearchHistory = useCallback((newQuery: string) => {
    setSearchHistory(prevHistory => {
      const updatedHistory = [
        newQuery,
        ...prevHistory.filter(item => item.toLowerCase() !== newQuery.toLowerCase())
      ].slice(0, MAX_HISTORY_LENGTH);
      
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
      } catch (err) {
        console.error("Failed to save search history:", err);
      }
      
      return updatedHistory;
    });
  }, []);

  const handleClearSearchHistory = useCallback(() => {
    setSearchHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (err) {
      console.error("Failed to clear search history:", err);
    }
  }, []);

  const handleSearch = async (e: React.FormEvent, newQuery?: string) => {
    e.preventDefault();
    const queryToSearch = newQuery || query;
    if (!queryToSearch.trim()) return;

    if (manuscript || selectedArticleIds.size > 0) {
      if (!window.confirm('Starting a new search will clear your current manuscript draft and selected articles. Are you sure you want to continue?')) {
        return; // Abort search if user cancels
      }
    }

    if (newQuery) {
        setQuery(queryToSearch);
    }
    
    updateSearchHistory(queryToSearch.trim());

    setIsLoadingSearch(true);
    setInitialSearch(false);
    setError(null);
    setArticles([]);
    setManuscript('');
    setSelectedArticleIds(new Set());
    setSuggestedQueries([]);

    try {
      const articlesPromise = searchArticles(queryToSearch);
      suggestRelatedQueries(queryToSearch).then(setSuggestedQueries);

      const results = await articlesPromise;
      const articlesWithIds: Article[] = results.map(art => ({
        ...art,
        id: crypto.randomUUID(),
      }));
      setArticles(articlesWithIds);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoadingSearch(false);
    }
  };


  const handleToggleSelectArticle = useCallback((articleId: string) => {
    setSelectedArticleIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(articleId)) {
        newSet.delete(articleId);
      } else {
        newSet.add(articleId);
      }
      return newSet;
    });
  }, []);
  
  const handleGenerateManuscript = async () => {
    if (selectedArticles.length === 0) {
      setError("Please select at least one article to generate a manuscript.");
      return;
    }

    setIsLoadingManuscript(true);
    setError(null);
    setManuscript('');

    try {
      const generatedText = await generateManuscript(selectedArticles);
      setManuscript(generatedText);
    } catch (err: any)
 {
      setError(err.message || 'An unknown error occurred while generating manuscript.');
    } finally {
      setIsLoadingManuscript(false);
    }
  };
  
  return (
    <>
      <Header />
      <main className="container mx-auto p-4 md:p-6">
        {error && (
          <div className="bg-rose-900/50 border border-rose-700 text-rose-300 px-4 py-3 rounded-lg relative mb-6" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
            <button
              onClick={() => setError(null)}
              className="absolute top-0 bottom-0 right-0 px-4 py-3"
              aria-label="Close error message"
            >
              <svg className="fill-current h-6 w-6 text-rose-300" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>
            </button>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            <div className="lg:col-span-3 space-y-6">
                <SearchSection
                    query={query}
                    setQuery={setQuery}
                    isLoadingSearch={isLoadingSearch}
                    handleSearch={handleSearch}
                    suggestedQueries={suggestedQueries}
                    searchHistory={searchHistory}
                    handleClearSearchHistory={handleClearSearchHistory}
                />
                <ResultsPanel
                    isLoadingSearch={isLoadingSearch}
                    articles={articles}
                    initialSearch={initialSearch}
                    selectedArticleIds={selectedArticleIds}
                    onToggleSelectArticle={handleToggleSelectArticle}
                />
            </div>
            <div className="lg:col-span-2 lg:sticky lg:top-24 space-y-6">
                <ManuscriptWorkspace
                    articles={articles}
                    selectedArticles={selectedArticles}
                    manuscript={manuscript}
                    isLoadingManuscript={isLoadingManuscript}
                    onGenerateManuscript={handleGenerateManuscript}
                />
            </div>
        </div>
      </main>
    </>
  );
};

export default App;
