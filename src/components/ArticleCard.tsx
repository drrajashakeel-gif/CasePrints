import React from 'react';
import { Article } from '../types';

interface ArticleCardProps {
  article: Article;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ article, isSelected, onToggleSelect }) => {
  return (
    <div className={`bg-slate-800 rounded-lg p-4 border-2 transition-colors duration-200 ${isSelected ? 'border-sky-500' : 'border-slate-700'}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 pr-4">
          <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-lg font-bold text-sky-400 hover:underline">
            {article.title}
          </a>
          <p className="text-sm text-slate-400 mt-1">
            {article.authors.slice(0, 3).join(', ')}{article.authors.length > 3 ? ' et al.' : ''}
          </p>
          <p className="text-sm text-slate-500">{article.journal}, {article.year}</p>
        </div>
        <div className="flex-shrink-0">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(article.id)}
            className="form-checkbox h-5 w-5 text-sky-600 bg-slate-700 border-slate-600 rounded focus:ring-sky-500 cursor-pointer"
          />
        </div>
      </div>
      <p className="text-slate-300 mt-3 text-sm leading-relaxed">{article.summary}</p>
    </div>
  );
};

export default ArticleCard;