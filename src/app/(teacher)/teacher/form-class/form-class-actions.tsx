'use client';

import { useState } from 'react';
import { updateFormTeacherRemark } from '@/server/actions/results';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';

export default function FormClassActions({ student }: { student: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Find the latest published result to attach the remark to
  const latestResult = student.results[0]; 

  async function handleSave() {
    if (!latestResult) return alert('No published result to add a remark to.');
    setLoading(true);
    const res = await updateFormTeacherRemark(latestResult.id, remark);
    setLoading(false);
    if (res.error) alert(res.error);
    else {
      setIsOpen(false);
      router.refresh();
    }
  }

  if (!latestResult) return <span className="text-xs text-slate-400">No result</span>;

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="text-blue-600 hover:underline font-medium text-sm">
        Write Remark
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 text-left">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#0A1F44]">Form Teacher's Remark</h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <textarea 
              value={remark}
              onChange={e => setRemark(e.target.value)}
              placeholder="Write your remark here..."
              className="w-full border rounded px-3 py-2 h-24 mb-4 focus:outline-none focus:ring-2 focus:ring-[#0A1F44]"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setIsOpen(false)} className="px-4 py-2 border rounded text-sm">Cancel</button>
              <button onClick={handleSave} disabled={loading} className="px-4 py-2 bg-[#0A1F44] text-white rounded text-sm disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Remark'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}