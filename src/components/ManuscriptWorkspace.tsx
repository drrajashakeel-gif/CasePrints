import React from 'react';
import { Article } from '../types';
import Spinner from './Spinner';
import ManuscriptEditor from './ManuscriptEditor';

interface ManuscriptWorkspaceProps {
  articles: Article[];
  selectedArticles: Article[];
  manuscript: string;
  isLoadingManuscript: boolean;
  onGenerateManuscript: () => void;
}

const ManuscriptWorkspace: React.FC<ManuscriptWorkspaceProps> = ({
  articles,
  selectedArticles,
  manuscript,
  isLoadingManuscript,
  onGenerateManuscript
}) => {
  const hasContentToShow = articles.length > 0 || selectedArticles.length > 0 || manuscript;

  if (manuscript) {
    return (
      <div className="bg-slate-800/50 rounded-lg border border-slate-700">
        <h2 className="text-xl font-bold text-sky-400 mb-4 px-4 pt-4 md:px-6 md:pt-6">Editable Manuscript Draft</h2>
        <div className="p-1 sm:p-2">
            <ManuscriptEditor 
              initialContent={manuscript}
              sourceArticles={selectedArticles}
            />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 rounded-lg border border-slate-700 p-4 md:p-6 h-full flex flex-col">
      <h2 className="text-xl font-bold text-sky-400 mb-4">Manuscript Generation</h2>
      {hasContentToShow ? (
        <div className="flex-grow flex flex-col min-h-[150px]">
          <div className="mb-4">
            <p className="text-slate-400">
              {selectedArticles.length > 0
                ? `${selectedArticles.length} article(s) selected.`
                : "Select articles from the search results to include."}
            </p>
            {selectedArticles.length > 0 && (
              <ul className="text-sm text-slate-300 list-disc list-inside max-h-40 overflow-y-auto mt-2 p-2 bg-slate-800 rounded">
                  {selectedArticles.map(a => <li key={a.id} className="truncate" title={a.title}>{a.title}</li>)}
              </ul>
            )}
          </div>
          <button
            onClick={onGenerateManuscript}
            disabled={isLoadingManuscript || selectedArticles.length === 0}
            className="w-full mt-auto flex items-center justify-center px-6 py-3 bg-teal-600 text-white font-semibold rounded-md hover:bg-teal-700 disabled:bg-teal-800 disabled:cursor-not-allowed transition-colors"
          >
            {isLoadingManuscript ? <Spinner size="sm"/> : 'Generate Manuscript'}
          </button>
        </div>
      ) : (
        <div className="text-center py-10 text-slate-500 flex-grow flex items-center justify-center">
            <p>Your selected articles will appear here.</p>
        </div>
      )}
    </div>
  );
};

export default ManuscriptWorkspace;
