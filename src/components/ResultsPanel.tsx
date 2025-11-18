import React from 'react';
import { Article } from '../types';
import SkeletonCard from './SkeletonCard';
import ArticleCard from './ArticleCard';

interface ResultsPanelProps {
  isLoadingSearch: boolean;
  articles: Article[];
  initialSearch: boolean;
  selectedArticleIds: Set<string>;
  onToggleSelectArticle: (articleId: string) => void;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({
  isLoadingSearch,
  articles,
  initialSearch,
  selectedArticleIds,
  onToggleSelectArticle,
}) => {
  return (
    <div className="space-y-4">
      {isLoadingSearch && [...Array(5)].map((_, i) => <SkeletonCard key={i} />)}
      
      {!isLoadingSearch && articles.length > 0 && articles.map(article => (
        <ArticleCard 
          key={article.id} 
          article={article} 
          isSelected={selectedArticleIds.has(article.id)}
          onToggleSelect={onToggleSelectArticle} 
        />
      ))}

      {!isLoadingSearch && articles.length === 0 && (
         <div className="text-center py-10 text-slate-500 bg-slate-800/30 rounded-lg">
            <p className="font-semibold">{initialSearch ? "Find medical case reports to begin your research." : "No articles found."}</p>
            <p className="text-sm mt-1">{initialSearch ? "Enter a topic in the search bar above." : "Try a different search term or use one of the suggestions."}</p>
         </div>
      )}
    </div>
  );
};

export default ResultsPanel;
