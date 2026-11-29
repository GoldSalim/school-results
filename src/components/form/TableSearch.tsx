'use client';
import { Search } from 'lucide-react';

export default function TableSearch() {
  return (
    <div className="w-full md:w-auto flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-slate-300 px-2">
      <Search className="h-4 w-4 text-slate-400" />
      <input
        type="text"
        placeholder="Search..."
        className="w-[200px] p-2 bg-transparent outline-none"
      />
    </div>
  );
}