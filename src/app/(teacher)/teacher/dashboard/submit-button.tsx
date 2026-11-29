'use client';

import { useState } from 'react';
import { submitResultsToAdmin } from '@/server/actions/results';
import { useRouter } from 'next/navigation';
import { Send } from 'lucide-react';

export default function TeacherSubmitButton({ resultId }: { resultId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!confirm('Are you sure you want to submit this result to the Admin? You will not be able to edit it after submission.')) return;
    
    setLoading(true);
    const res = await submitResultsToAdmin([resultId]);
    setLoading(false);
    
    if (res.error) alert(res.error);
    else router.refresh();
  }

  return (
    <button
      onClick={handleSubmit}
      disabled={loading}
      className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm font-medium transition disabled:opacity-50"
    >
      <Send className="h-4 w-4" />
      {loading ? 'Submitting...' : 'Submit to Admin'}
    </button>
  );
}