'use client';

import { useState } from 'react';
import { updateTeacher } from '@/server/actions/teachers';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';

type Teacher = { id: string; name: string; email: string; teacherAssignments: { subjectId: string, classId: string }[] };

export default function EditTeacherModal({ 
  teacher, classes, subjects, onClose 
}: { 
  teacher: Teacher, 
  classes: any[], 
  subjects: any[], 
  onClose: () => void 
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Get the current assignment (assuming a teacher has 1 assignment for now)
  const currentAssignment = teacher.teacherAssignments[0];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError(null);
    
    const formData = new FormData(e.currentTarget);
    formData.append('teacherId', teacher.id);
    
    const res = await updateTeacher(formData);
    
    if (res.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.refresh();
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-bold text-[#0A1F44]">Edit Teacher</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={onSubmit} className="p-4 space-y-4">
          {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}
          
          <div>
            <label className="text-sm font-medium">Full Name</label>
            <input name="name" defaultValue={teacher.name} required className="w-full border rounded px-3 py-2 mt-1 outline-none focus:ring-2 focus:ring-[#0A1F44]" />
          </div>
          <div>
            <label className="text-sm font-medium">Email Address</label>
            <input name="email" type="email" defaultValue={teacher.email} required className="w-full border rounded px-3 py-2 mt-1 outline-none focus:ring-2 focus:ring-[#0A1F44]" />
          </div>
          <div>
            <label className="text-sm font-medium">Assign Subject</label>
            <select name="subjectId" defaultValue={currentAssignment?.subjectId} required className="w-full border rounded px-3 py-2 mt-1 bg-white">
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Assign Class</label>
            <select name="classId" defaultValue={currentAssignment?.classId} required className="w-full border rounded px-3 py-2 mt-1 bg-white">
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded text-sm font-medium hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-[#0A1F44] text-white rounded text-sm font-medium hover:bg-opacity-90 disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}