'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';

type Student = { id: string; fullName: string; admissionNo: string };

export default function TeacherUploadForm({ 
  students, subjectId, classId, termId, initialScores 
}: { 
  students: Student[], subjectId: string, classId: string, termId: string, initialScores: Record<string, any> 
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [scores, setScores] = useState(initialScores);

  function handleScoreChange(studentId: string, field: string, value: string) {
    let num = Number(value);
    if (field === 'firstCA' || field === 'secondCA' || field === 'thirdCA') { if (num > 10) value = '10'; }
    if (field === 'exam' && num > 70) value = '70';

    setScores(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: value }
    }));
  }

  function getGrade(total: number) {
    if (total >= 75) return 'A1';
    if (total >= 70) return 'B2';
    if (total >= 65) return 'B3';
    if (total >= 60) return 'C4';
    if (total >= 55) return 'C5';
    if (total >= 50) return 'C6';
    if (total >= 45) return 'D7';
    if (total >= 40) return 'E8';
    if (total > 0) return 'F9';
    return '-';
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMessage(null);

    const formatted = students.map(s => ({
      studentId: s.id,
      firstCA: Number(scores[s.id]?.firstCA) || 0,
      secondCA: Number(scores[s.id]?.secondCA) || 0,
      thirdCA: Number(scores[s.id]?.thirdCA) || 0,
      exam: Number(scores[s.id]?.exam) || 0,
    }));

    try {
      const res = await fetch('/api/teacher/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId, subjectId, termId, scores: formatted }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Failed to save scores' });
      } else {
        setMessage({ type: 'success', text: 'Scores saved successfully!' });
        router.refresh();
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    }
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="bg-white border rounded-lg shadow-sm overflow-hidden">
      {message && (
        <div className={`p-3 border-b ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message.text}
        </div>
      )}
      
      <div className="overflow-x-auto w-full">
        <table className="w-full text-sm text-left whitespace-nowrap min-w-[600px]">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-2 py-3 text-center">1st CA</th>
              <th className="px-2 py-3 text-center">2nd CA</th>
              <th className="px-2 py-3 text-center">3rd CA</th>
              <th className="px-2 py-3 text-center">Exam</th>
              <th className="px-2 py-3 text-center bg-slate-200 font-bold">Total</th>
              <th className="px-2 py-3 text-center bg-slate-200 font-bold">Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {students.map(student => {
              const s = scores[student.id] || { firstCA: '', secondCA: '', thirdCA: '', exam: '' };
              const total = (Number(s.firstCA)||0) + (Number(s.secondCA)||0) + (Number(s.thirdCA)||0) + (Number(s.exam)||0);
              const grade = getGrade(total);

              return (
                <tr key={student.id}>
                  <td className="px-4 py-3 font-medium">
                    <div className="text-[#0A1F44]">{student.fullName}</div>
                    <div className="text-xs text-slate-500">{student.admissionNo}</div>
                  </td>
                  <td className="px-2 py-3 text-center"><input type="number" min="0" max="10" value={s.firstCA} onChange={e => handleScoreChange(student.id, 'firstCA', e.target.value)} className="w-16 border rounded px-2 py-1 text-center" /></td>
                  <td className="px-2 py-3 text-center"><input type="number" min="0" max="10" value={s.secondCA} onChange={e => handleScoreChange(student.id, 'secondCA', e.target.value)} className="w-16 border rounded px-2 py-1 text-center" /></td>
                  <td className="px-2 py-3 text-center"><input type="number" min="0" max="10" value={s.thirdCA} onChange={e => handleScoreChange(student.id, 'thirdCA', e.target.value)} className="w-16 border rounded px-2 py-1 text-center" /></td>
                  <td className="px-2 py-3 text-center"><input type="number" min="0" max="70" value={s.exam} onChange={e => handleScoreChange(student.id, 'exam', e.target.value)} className="w-16 border rounded px-2 py-1 text-center" /></td>
                  
                  <td className="px-2 py-3 text-center font-bold bg-slate-100">{total || '-'}</td>
                  <td className={`px-2 py-3 text-center font-bold bg-slate-100 ${
                    grade.startsWith('A') ? 'text-green-600' :
                    grade.startsWith('B') ? 'text-blue-600' :
                    grade.startsWith('C') ? 'text-yellow-600' :
                    grade.startsWith('D') || grade.startsWith('E') ? 'text-orange-500' : 'text-red-600'
                  }`}>{grade}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className="p-4 bg-slate-50 border-t flex justify-end">
        <button type="submit" disabled={loading} className="bg-[#0A1F44] text-white px-6 py-2 rounded font-medium flex items-center gap-2 hover:bg-opacity-90 disabled:opacity-50">
          <Save className="h-4 w-4" /> {loading ? 'Saving...' : 'Save Scores'}
        </button>
      </div>
    </form>
  );
}