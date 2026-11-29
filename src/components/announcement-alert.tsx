'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

type Announcement = {
  id: string;
  title: string;
  content: string;
};

export default function AnnouncementAlert({ announcements }: { announcements: Announcement[] }) {
  const [isVisible, setIsVisible] = useState(true);

  if (announcements.length === 0 || !isVisible) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3 shadow-sm relative">
      <button 
        onClick={() => setIsVisible(false)}
        className="absolute top-3 right-3 text-amber-600 hover:text-amber-800 bg-amber-100 hover:bg-amber-200 p-1 rounded-full transition-colors"
        aria-label="Close announcement"
      >
        <X className="h-4 w-4" />
      </button>

      <h3 className="font-bold text-amber-800 flex items-center gap-2 pr-8">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
        </span>
        Latest Announcements
      </h3>
      
      <div className="space-y-2">
        {announcements.map((a) => (
          <div key={a.id} className="bg-white p-3 rounded-lg shadow-sm border border-amber-100">
            <p className="font-semibold text-[#0A1F44]">{a.title}</p>
            <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{a.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}