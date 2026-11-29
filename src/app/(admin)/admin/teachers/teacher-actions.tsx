'use client';

import { useState } from 'react';
import { deleteTeacher } from '@/server/actions/teachers';
import { useRouter } from 'next/navigation';
import { Edit, Trash2 } from 'lucide-react';
import EditTeacherModal from './edit-teacher-modal';

export default function TeacherActions({ teacher, classes, subjects }: { teacher: any, classes: any[], subjects: any[] }) {
  const router = useRouter();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete ${teacher.name}?`)) return;
    
    setIsDeleting(true);
    const res = await deleteTeacher(teacher.id);
    setIsDeleting(false);
    
    if (res.error) alert(res.error);
    else router.refresh();
  }

  return (
    <>
      <div className="flex items-center justify-end gap-2">
        <button onClick={() => setIsEditOpen(true)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition" title="Edit">
          <Edit className="h-4 w-4" />
        </button>
        <button onClick={handleDelete} disabled={isDeleting} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50" title="Delete">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {isEditOpen && (
        <EditTeacherModal 
          teacher={teacher} 
          classes={classes}
          subjects={subjects}
          onClose={() => setIsEditOpen(false)} 
        />
      )}
    </>
  );
}