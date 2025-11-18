import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

// A helper to apply inline formatting like bold text.
// It splits the text by the ** delimiter and wraps the content in a <strong> element.
const applyInlineFormatting = (text: string): React.ReactNode[] => {
  const parts = text.split(/(\*\*.*?\*\*)/g).filter(Boolean); // Split by bold tags, keeping them
  
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold text-gray-100">{part.slice(2, -2)}</strong>;
    }
    // Return the plain text part
    return part;
  });
};


const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {

  // Renders a block of text which could be a paragraph or a list.
  const renderContentBlock = (block: string, key: string | number) => {
    if (!block.trim()) return null;

    const lines = block.trim().split('\n');

    const isOrderedList = lines.length > 0 && lines.every(line => /^\s*\d+\.\s/.test(line.trim()));
    if (isOrderedList) {
      return (
        <ol key={key} className="list-decimal list-inside mb-4 pl-5 space-y-2 text-gray-300">
          {lines.map((item, i) => (
            <li key={i}>{applyInlineFormatting(item.trim().replace(/^\s*\d+\.\s/, ''))}</li>
          ))}
        </ol>
      );
    }
    
    const isUnorderedList = lines.length > 0 && lines.every(line => /^\s*[-*]\s/.test(line.trim()));
    if (isUnorderedList) {
        return (
            <ul key={key} className="list-disc list-inside mb-4 pl-5 space-y-2 text-gray-300">
            {lines.map((item, i) => (
                <li key={i}>{applyInlineFormatting(item.trim().replace(/^\s*[-*]\s/, ''))}</li>
            ))}
            </ul>
        );
    }

    // Otherwise, treat it as a paragraph.
    return (
      <p key={key} className="mb-4 leading-relaxed text-gray-300">
        {applyInlineFormatting(block)}
      </p>
    );
  };

  // Split the entire content by headings to create major sections.
  const sections = content.split(/(\r?\n##\s.*)/g).filter(Boolean);

  return (
    <div className="prose prose-invert max-w-none">
      {sections.map((section, index) => {
        // If the section is a heading, render it as such.
        if (section.match(/^\r?\n##\s/)) {
          const title = section.replace(/^\r?\n##\s/, '').trim();
          return (
            <h2 key={index} className="text-2xl font-bold mt-8 mb-4 pb-2 border-b border-gray-700 text-blue-400">
              {title}
            </h2>
          );
        }
        
        // For the content within a section, split it into blocks by double newlines.
        const contentBlocks = section.trim().split(/\n{2,}/);
        
        return contentBlocks.map((block, blockIndex) => renderContentBlock(block, `${index}-${blockIndex}`));
      })}
    </div>
  );
};

export default MarkdownRenderer;