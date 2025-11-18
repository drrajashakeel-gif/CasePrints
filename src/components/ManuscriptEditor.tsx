import React, { useState, useEffect, useRef } from 'react';
import { Article } from '../types';

// Helper function to apply simple inline markdown formatting.
const applyInlineFormatting = (text: string): string => {
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
};

// Converts the full markdown string from the API into an HTML string for the editor.
const markdownToHtml = (content: string): string => {
  let html = '';
  // Split by headings, keeping the heading delimiter
  const sections = content.split(/(\r?\n##\s.*)/g).filter(Boolean);

  sections.forEach(section => {
    // Handle H2 headings
    if (section.match(/^\r?\n##\s/)) {
      const title = section.replace(/^\r?\n##\s/, '').trim();
      html += `<h2 class="text-2xl font-bold mt-8 mb-4 pb-2 border-b border-gray-700 text-blue-400">${title}</h2>`;
      return;
    }

    // Handle content blocks (paragraphs, lists)
    const contentBlocks = section.trim().split(/\n{2,}/);
    contentBlocks.forEach(block => {
      if (!block.trim()) return;

      const lines = block.trim().split('\n');
      const isOrderedList = lines.length > 0 && lines.every(line => /^\s*\d+\.\s/.test(line.trim()));
      const isUnorderedList = lines.length > 0 && lines.every(line => /^\s*[-*]\s/.test(line.trim()));

      if (isOrderedList) {
        html += '<ol class="list-decimal list-inside mb-4 pl-5 space-y-2 text-gray-300">';
        lines.forEach(item => {
          const formattedItem = applyInlineFormatting(item.trim().replace(/^\s*\d+\.\s/, ''));
          html += `<li>${formattedItem}</li>`;
        });
        html += '</ol>';
      } else if (isUnorderedList) {
        html += '<ul class="list-disc list-inside mb-4 pl-5 space-y-2 text-gray-300">';
        lines.forEach(item => {
          const formattedItem = applyInlineFormatting(item.trim().replace(/^\s*[-*]\s/, ''));
          html += `<li>${formattedItem}</li>`;
        });
        html += '</ul>';
      } else {
        html += `<p class="mb-4 leading-relaxed text-gray-300">${applyInlineFormatting(block)}</p>`;
      }
    });
  });

  return html;
};

interface ManuscriptEditorProps {
  initialContent: string;
  sourceArticles: Article[];
}

interface ToolbarButtonProps {
  children: React.ReactNode;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  title: string;
  disabled?: boolean;
}

const ToolbarButton = ({ children, onClick, title, disabled = false }: ToolbarButtonProps) => (
  <button
    type="button"
    onMouseDown={(e) => { e.preventDefault(); if (!disabled) onClick(e); }}
    title={title}
    disabled={disabled}
    className="p-2 rounded-md text-gray-400 hover:bg-gray-700 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:text-gray-600 disabled:hover:bg-transparent"
  >
    {children}
  </button>
);

interface CitationModalProps {
  articles: Article[];
  onSelect: (article: Article) => void;
  onClose: () => void;
}

const CitationModal: React.FC<CitationModalProps> = ({ articles, onSelect, onClose }) => {
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-sky-400">Select an Article to Cite</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="overflow-y-auto p-4 space-y-2">
                    {articles.map(article => (
                        <div key={article.id} onClick={() => onSelect(article)} className="p-3 bg-slate-700/50 rounded-md hover:bg-slate-700 cursor-pointer transition-colors">
                            <p className="font-semibold text-sky-300">{article.title}</p>
                            <p className="text-xs text-slate-400 mt-1">{article.authors.join(', ')} ({article.year})</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


const ManuscriptEditor: React.FC<ManuscriptEditorProps> = ({ initialContent, sourceArticles }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const [isCopied, setIsCopied] = useState(false);
  const [isCiteModalOpen, setIsCiteModalOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  
  const [citationStyle, setCitationStyle] = useState('vancouver');
  const [citedArticles, setCitedArticles] = useState<Map<string, Article>>(new Map());
  const [citationOrder, setCitationOrder] = useState<string[]>([]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = markdownToHtml(initialContent);
    }
    setCitedArticles(new Map());
    setCitationOrder([]);
  }, [initialContent]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCopy = () => {
    if (editorRef.current) {
      navigator.clipboard.writeText(editorRef.current.innerText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const createDownloadLink = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setIsExportMenuOpen(false);
  }

  const handleExportTxt = () => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    createDownloadLink(blob, 'manuscript.txt');
  }

  const handleExportPdf = () => {
    const contentNode = editorRef.current;
    if (!contentNode) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow pop-ups for this site to print the document.");
      return;
    }
    
    printWindow.document.write('<html><head><title>Manuscript Draft</title>');
    printWindow.document.write('<style>body { font-family: sans-serif; line-height: 1.5; } h2 { font-size: 1.5em; margin-top: 1.5em; border-bottom: 1px solid #ccc; padding-bottom: 0.3em; } ol, ul { padding-left: 2em; } </style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(contentNode.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
    setIsExportMenuOpen(false);
  }

  const handleExportDocx = () => {
    if (!editorRef.current) return;
    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: sans-serif; }
          h2 { color: #333; border-bottom: 1px solid #ccc; }
        </style>
        </head>
        <body>
          ${editorRef.current.innerHTML}
        </body>
        </html>
    `;
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    createDownloadLink(blob, 'manuscript.doc');
  }


  const applyFormat = (command: string) => {
    document.execCommand(command, false);
    editorRef.current?.focus();
  };
  
  const insertList = (type: 'insertOrderedList' | 'insertUnorderedList') => {
    document.execCommand(type, false);
    editorRef.current?.focus();
  };

  const handleInsertCitation = (article: Article) => {
    let order = [...citationOrder];
    let articlesMap = new Map(citedArticles);

    if (!articlesMap.has(article.id)) {
        order.push(article.id);
        articlesMap.set(article.id, article);
        setCitationOrder(order);
        setCitedArticles(articlesMap);
    }
    
    const citationNumber = order.indexOf(article.id) + 1;
    document.execCommand('insertText', false, `[${citationNumber}]`);
    editorRef.current?.focus();
    setIsCiteModalOpen(false);
  };

  const handleGenerateReferences = () => {
    const editorNode = editorRef.current;
    if (!editorNode) return;

    let existingRefs = editorNode.querySelector('#references-section-wrapper');
    if (existingRefs) {
      existingRefs.remove();
    }

    if (citationOrder.length === 0) return;

    const referencesListHtml = citationOrder.map((articleId, index) => {
        const article = citedArticles.get(articleId);
        if (!article) return '';
        const authors = article.authors.join(', ');
        let referenceText = '';
        if (citationStyle === 'vancouver') {
            referenceText = `${index + 1}. ${authors}. ${article.title}. ${article.journal}. ${article.year}.`;
        } else { // Simplified APA
            referenceText = `${authors} (${article.year}). ${article.title}. <i>${article.journal}</i>.`;
        }
        return `<li>${referenceText}</li>`;
    }).join('');
    
    const listTag = citationStyle === 'vancouver' ? 'ol' : 'ul';
    const listClass = citationStyle === 'vancouver' ? 'list-decimal' : 'list-none';

    const newReferencesHtml = `
        <h2 class="text-2xl font-bold mt-8 mb-4 pb-2 border-b border-gray-700 text-blue-400">References</h2>
        <${listTag} class="list-inside mb-4 pl-5 space-y-2 text-gray-300 ${listClass}">
            ${referencesListHtml}
        </${listTag}>
    `;

    const newRefsWrapper = document.createElement('div');
    newRefsWrapper.id = 'references-section-wrapper';
    newRefsWrapper.innerHTML = newReferencesHtml;
    editorNode.appendChild(newRefsWrapper);
  };

  return (
    <>
      {isCiteModalOpen && (
          <CitationModal 
            articles={sourceArticles} 
            onSelect={handleInsertCitation} 
            onClose={() => setIsCiteModalOpen(false)}
          />
      )}
      <div className="border border-gray-700 rounded-lg bg-gray-800">
        <div className="flex items-center gap-1 p-2 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700 rounded-t-lg flex-wrap">
          {/* Fix: Added SVG icons as children to ToolbarButton components to resolve missing 'children' prop error. */}
          <ToolbarButton onClick={() => applyFormat('bold')} title="Bold">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M13.5,15.5H10V12.5H13.5C14.33,12.5 15,13.17 15,14C15,14.83 14.33,15.5 13.5,15.5M10,6.5H13A2.5,2.5 0 0,1 15.5,9A2.5,2.5 0 0,1 13,11.5H10M7,5H13.25C15.32,5 17,6.68 17,8.75C17,10.15 16.2,11.33 15,11.85V12A3.5,3.5 0 0,1 18.5,15.5A3.5,3.5 0 0,1 15,19H7V5Z" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => applyFormat('italic')} title="Italic">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M10,4V7H12.21L8.79,15H6V18H14V15H11.79L15.21,7H18V4H10Z" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => insertList('insertUnorderedList')} title="Unordered List">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M7,5H21V7H7V5M7,11H21V13H7V11M7,17H21V19H7V17M4,5A1,1 0 0,1 5,6A1,1 0 0,1 4,7A1,1 0 0,1 3,6A1,1 0 0,1 4,5M4,11A1,1 0 0,1 5,12A1,1 0 0,1 4,13A1,1 0 0,1 3,12A1,1 0 0,1 4,11M4,17A1,1 0 0,1 5,18A1,1 0 0,1 4,19A1,1 0 0,1 3,18A1,1 0 0,1 4,17Z" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => insertList('insertOrderedList')} title="Ordered List">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M7,5H21V7H7V5M7,13H21V11H7V13M7,19H21V17H7V19M5,9H1V4H2V5.5L3.5,4L5,5.5V9M5,15H1V11H5V12.5L3.5,11L2,12.5V13.5H5V15M5,21H1V17H5V18.5L3.5,17L2,18.5V19.5H5V21Z" /></svg>
          </ToolbarButton>
          
          <div className="w-px h-6 bg-gray-700 mx-2"></div>

          <ToolbarButton onClick={() => setIsCiteModalOpen(true)} title="Insert Citation" disabled={sourceArticles.length === 0}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M10 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V9.5c0-.42-.14-.81-.38-1.12L16.5 4.38A1.5 1.5 0 0 0 15.38 4H10zm0 2h5v4h4v8h-8V6zm6.5 1.5L19 10h-2.5V7.5z"/></svg>
          </ToolbarButton>
          <ToolbarButton onClick={handleGenerateReferences} title="Generate References" disabled={citationOrder.length === 0}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM7 17v-2h10v2H7zm10-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
          </ToolbarButton>

          <div className="w-px h-6 bg-gray-700 mx-2"></div>

          <select value={citationStyle} onChange={e => setCitationStyle(e.target.value)} className="bg-gray-700 text-gray-300 rounded-md p-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="vancouver">Vancouver</option>
              <option value="apa">APA (simplified)</option>
          </select>

          <div className="flex-grow"></div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm bg-gray-700 hover:bg-gray-600 transition-colors"
          >
            {isCopied ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-400" viewBox="0 0 24 24"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
                Copied!
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24"><path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                Copy Text
              </>
            )}
          </button>

            <div className="relative ml-2" ref={exportMenuRef}>
                <button
                    onClick={() => setIsExportMenuOpen(prev => !prev)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm bg-sky-600 hover:bg-sky-700 text-white transition-colors"
                    title="Export manuscript"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24"><path fill="currentColor" d="M5 20h14v-2H5v2zm14-9h-4V3H9v8H5l7 7 7-7z"/></svg>
                    Export
                </button>
                {isExportMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-slate-700 border border-slate-600 rounded-md shadow-lg z-20 p-1">
                        <button onClick={handleExportTxt} className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm text-slate-200 hover:bg-slate-600 rounded-md transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M6 2h8.5L19 6.5V22H6V2M4 0v24h17l-5-5V0H4m9 4v4h4V4h-4Z"/></svg>
                            Plain Text (.txt)
                        </button>
                        <button onClick={handleExportPdf} className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm text-slate-200 hover:bg-slate-600 rounded-md transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3 14H8v-2h8v2zm3-4H8v-2h11v2zm0-4H8V7h11v2z"/></svg>
                            PDF Document
                        </button>
                        <button onClick={handleExportDocx} className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm text-slate-200 hover:bg-slate-600 rounded-md transition-colors">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24"><path fill="currentColor" d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 13v-2.5L9.5 15H8l3-4l-3-4h1.5l1.5 2.5V7H13v8zm3-6h-2.5V7H16v2z"/></svg>
                            Word Document (.doc)
                        </button>
                    </div>
                )}
            </div>
        </div>
        <div
          ref={editorRef}
          contentEditable
          className="p-4 prose prose-invert max-w-none focus:outline-none h-96 overflow-y-auto"
          aria-label="Manuscript content"
        />
      </div>
    </>
  );
};

export default ManuscriptEditor;