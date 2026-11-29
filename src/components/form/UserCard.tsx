'use client';

export default function UserCard({ name, role }: { name: string; role: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col items-end">
        <span className="text-sm font-semibold text-white">{name}</span>
        <span className="text-xs text-slate-400 capitalize">{role.toLowerCase()}</span>
      </div>
      <div className="w-10 h-10 rounded-full bg-white text-[#0A1F44] flex items-center justify-center font-bold shadow-sm">
        {name?.charAt(0).toUpperCase()}
      </div>
    </div>
  );
}