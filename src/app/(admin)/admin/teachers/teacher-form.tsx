'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createTeacher } from '@/server/actions/teachers';

export default function TeacherForm({ classes, subjects }: { classes: any[], subjects: any[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError(null);
    
    const formData = new FormData(e.currentTarget);
    const res = await createTeacher(formData);
    
    if (res.error) setError(res.error);
    else {
      alert('Teacher account created!');
      (e.target as HTMLFormElement).reset();
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}
      
      <div>
        <label className="text-sm font-medium">Full Name</label>
        <input name="name" required className="w-full border rounded px-3 py-2 mt-1" />
      </div>
      <div>
        <label className="text-sm font-medium">Email Address</label>
        <input name="email" type="email" required className="w-full border rounded px-3 py-2 mt-1" />
      </div>
      <div>
        <label className="text-sm font-medium">Password</label>
        <input name="password" type="password" required minLength={6} className="w-full border rounded px-3 py-2 mt-1" />
      </div>
      <div>
        <label className="text-sm font-medium">Assign Subject</label>
        <select name="subjectId" required className="w-full border rounded px-3 py-2 mt-1 bg-white">
          <option value="">Select Subject...</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">Assign Class</label>
        <select name="classId" required className="w-full border rounded px-3 py-2 mt-1 bg-white">
          <option value="">Select Class...</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      
      <button type="submit" disabled={loading} className="w-full bg-[#0A1F44] text-white rounded py-2 font-medium hover:bg-opacity-90 disabled:opacity-50">
        {loading ? 'Creating...' : 'Create Teacher'}
      </button>
    </form>
  );
}