'use client';

import { useState } from 'react';
import { publishResults } from '@/server/actions/results';
import { useRouter } from 'next/navigation';
import { CheckCircle } from 'lucide-react';

export default function PublishDialog({ resultId }: { resultId: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  async function handlePublish() {
    setLoading(true);
    const res = await publishResults([resultId], remark);
    setLoading(false);
    if (res.success) {
      setIsOpen(false);
      router.refresh();
    } else {
      alert(res.error);
    }
  }

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded text-sm font-medium transition">
        <CheckCircle className="h-4 w-4" /> Publish
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-[#0A1F44] mb-4">Publish Result</h3>
            <label className="block text-sm font-medium mb-1">Principal's Remark (Optional)</label>
            <textarea 
              value={remark}
              onChange={e => setRemark(e.target.value)}
              placeholder="e.g., Promoted to the next class."
              className="w-full border rounded px-3 py-2 h-24 mb-4 focus:outline-none focus:ring-2 focus:ring-[#0A1F44]"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setIsOpen(false)} className="px-4 py-2 border rounded text-sm hover:bg-slate-50">Cancel</button>
              <button onClick={handlePublish} disabled={loading} className="px-4 py-2 bg-[#0A1F44] text-white rounded text-sm disabled:opacity-50">
                {loading ? 'Publishing...' : 'Confirm Publish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}