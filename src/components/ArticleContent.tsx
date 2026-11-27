import React from 'react';
import { parseArticleBlocks, type InlineToken } from '../utils/articles';

function renderInline(tokens: InlineToken[]): React.ReactNode {
  return tokens.map((token, idx) => {
    if (token.type === 'bold') {
      return (
        <strong key={idx} className="font-semibold text-[#141413]">
          {token.text}
        </strong>
      );
    }
    if (token.type === 'italic') {
      return (
        <em key={idx} className="italic text-[#292524]">
          {token.text}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token.text}</React.Fragment>;
  });
}

export function ArticleContent({ content }: { content: string }) {
  const blocks = parseArticleBlocks(content);

  return (
    <div className="space-y-6 text-[16px] leading-[1.75] text-[#292524]">
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <h2
              key={index}
              className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#141413] pt-4 pb-1 border-b border-[#E7E5E0]"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === 'h3') {
          return (
            <h3
              key={index}
              className="font-display text-xl font-semibold tracking-tight text-[#141413] pt-2"
            >
              {block.text}
            </h3>
          );
        }
        if (block.type === 'quote') {
          return (
            <blockquote
              key={index}
              className="my-7 py-5 px-6 bg-[#F3F1EB] border border-[#E7E5E0] rounded-lg font-display italic text-lg sm:text-xl leading-relaxed text-[#141413]"
            >
              {renderInline(block.tokens)}
            </blockquote>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={index} className="space-y-3 pl-5 list-disc marker:text-[#0F5132]">
              {block.items.map((itemTokens, itemIdx) => (
                <li key={itemIdx} className="pl-1">
                  {renderInline(itemTokens)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="text-[#292524]">
            {renderInline(block.tokens)}
          </p>
        );
      })}
    </div>
  );
}
