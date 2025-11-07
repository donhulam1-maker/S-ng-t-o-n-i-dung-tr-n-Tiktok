
import React, { useState } from 'react';
import type { VideoContent } from '../types';
import { CopyIcon, CheckIcon, ImageIcon } from './icons';

interface ContentCardProps {
  content: VideoContent;
  index: number;
}

const ContentCard: React.FC<ContentCardProps> = ({ content, index }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const hashtagsText = content.hashtags.join(' ');
    const descriptionText = content.description;
    const fullScriptText = `Chủ đề: ${content.topic}\n\n${content.script}\n\n${hashtagsText}\n\nMô tả:\n${descriptionText}`;
    navigator.clipboard.writeText(fullScriptText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const formattedScript = content.script
    .split(/(1️⃣ HOOK:|2️⃣ NỘI DUNG CHÍNH:|3️⃣ KẾT LUẬN CHỮA LÀNH:)/)
    .filter(part => part.trim() !== '')
    .map((part, i) => {
        if (part.includes('HOOK')) {
            return <p key={i} className="font-bold text-emerald-700 mt-4 mb-1">{part.trim()}</p>;
        }
        if (part.includes('NỘI DUNG CHÍNH')) {
            return <p key={i} className="font-bold text-emerald-700 mt-4 mb-1">{part.trim()}</p>;
        }
        if (part.includes('KẾT LUẬN CHỮA LÀNH')) {
            return <p key={i} className="font-bold text-emerald-700 mt-4 mb-1">{part.trim()}</p>;
        }
        return <p key={i} className="text-stone-700 leading-relaxed">{part.trim()}</p>
    });

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-2xl shadow-sm transition-all duration-300 hover:shadow-lg p-6 md:p-8 relative">
      <div className="absolute top-4 right-4">
        <button
          onClick={handleCopy}
          className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors duration-200 ${
            copied
              ? 'bg-emerald-100 text-emerald-600'
              : 'bg-stone-100 text-stone-500 hover:bg-emerald-100 hover:text-emerald-600'
          }`}
          aria-label="Sao chép kịch bản"
        >
          {copied ? <CheckIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
        </button>
      </div>
      <h3 className="text-xl md:text-2xl font-bold text-emerald-800 pr-12 mb-4">
        <span className="text-stone-400 font-light mr-2">#{index + 1}</span> {content.topic}
      </h3>

      {content.thumbnailUrl ? (
        <img 
            src={content.thumbnailUrl} 
            alt={`Thumbnail for ${content.topic}`} 
            className="w-full object-cover rounded-xl aspect-[9/16] my-4 border border-stone-200"
        />
      ) : (
        <div className="w-full aspect-[9/16] bg-stone-100 rounded-xl flex items-center justify-center my-4 border border-dashed border-stone-300">
            <ImageIcon className="w-12 h-12 text-stone-400" />
        </div>
      )}

      <div className="space-y-2 text-base">{formattedScript}</div>

      {content.hashtags && content.hashtags.length > 0 && (
        <div className="mt-6 pt-4 border-t border-stone-200 flex flex-wrap gap-2">
          {content.hashtags.map((tag, i) => (
            <span key={i} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-sm font-medium rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      {content.description && (
         <div className="mt-6 pt-4 border-t border-stone-200">
            <h4 className="font-semibold text-emerald-800 mb-2">Mô tả Video</h4>
            <p className="text-stone-600 text-sm leading-relaxed italic">"{content.description}"</p>
         </div>
      )}
    </div>
  );
};

export default ContentCard;