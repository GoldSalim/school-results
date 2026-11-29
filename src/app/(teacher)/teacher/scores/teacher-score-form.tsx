'use client';

import { useState, useEffect } from 'react';
import { saveTeacherScores } from '@/server/actions/results';
import { Loader2, Save } from 'lucide-react';

type Assignment = { id: string; classId: string; subjectId: string; class: { name: string }, subject: { name: string } };
type Student = { id: string; fullName: string; admissionNo: string };
type ScoreState = Record<string, { firstCA: string, secondCA: string, thirdCA: string, exam: string }>;

export default function TeacherScoreForm({ assignments, termId }: { assignments: Assignment[], termId: string }) {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [scores, setScores] = useState<ScoreState>({});
  const [teacherRemark, setTeacherRemark] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

  const selectedAssignment = assignments.find(a => a.id === selectedAssignmentId);

  useEffect(() => {
    if (!selectedAssignment || !termId) {
      setStudents([]); setScores({}); return;
    }
    setFetching(true);
    
    Promise.all([
      fetch(`/api/teacher/students?classId=${selectedAssignment.classId}`).then(res => res.json()),
      fetch(`/api/teacher/scores?classId=${selectedAssignment.classId}&subjectId=${selectedAssignment.subjectId}&termId=${termId}`).then(res => res.json())
    ])
      .then(([studentsData, existingScores]) => {
        setStudents(studentsData);
        const initialScores: ScoreState = {};
        studentsData.forEach((student: Student) => {
          const saved = existingScores[student.id];
          initialScores[student.id] = saved 
            ? { firstCA: saved.firstCA, secondCA: saved.secondCA, thirdCA: saved.thirdCA, exam: saved.exam }
            : { firstCA: '', secondCA: '', thirdCA: '', exam: '' };
        });
        setScores(initialScores);
        setFetching(false);
      })
      .catch(() => setFetching(false));
  }, [selectedAssignment, termId]);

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

  // FIXED handleScoreChange function
  function handleScoreChange(studentId: string, field: keyof typeof scores[string], value: string) {
    let num = Number(value);
    
    if (field === 'exam') {
      if (num > 70) value = '70'; // Max 70 for Exam
    } else {
      if (num > 10) value = '10'; // Max 10 for CAs
    }

    setScores(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: value }
    }));
  }

  async function onSubmit() {
    if (!selectedAssignment || !termId) return;
    setLoading(true); setMessage(null);

    const formattedScores = Object.entries(scores).map(([studentId, s]) => ({
      studentId,
      firstCA: Number(s.firstCA) || 0,
      secondCA: Number(s.secondCA) || 0,
      thirdCA: Number(s.thirdCA) || 0,
      exam: Number(s.exam) || 0,
    }));

    const res = await saveTeacherScores({ 
      classId: selectedAssignment.classId, 
      subjectId: selectedAssignment.subjectId, 
      termId, 
      scores: formattedScores,
      teacherRemark
    });

    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Scores and remark saved successfully!' });
    }
    setLoading(false);
  }

  if (!termId) {
    return <p className="text-red-500">No active term found. Please contact the Admin.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="max-w-md">
        <label className="block text-sm font-medium mb-1">Select Assignment</label>
        <select 
          value={selectedAssignmentId} 
          onChange={e => setSelectedAssignmentId(e.target.value)} 
          className="w-full border rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#0A1F44]"
        >
          <option value="">Select Class & Subject...</option>
          {assignments.map(a => (
            <option key={a.id} value={a.id}>{a.class.name} - {a.subject.name}</option>
          ))}
        </select>
      </div>

      {fetching && <div className="text-sm text-slate-500">Loading students...</div>}

      {selectedAssignment && students.length > 0 && (
        <div className="border rounded-lg overflow-x-auto shadow-sm bg-white">
          <table className="w-full text-sm text-left whitespace-nowrap min-w-[600px]">
            <thead className="bg-[#0A1F44] text-white">
              <tr>
                <th className="px-4 py-3 font-medium w-48">Student Name</th>
                <th className="px-2 py-2 text-center border-l">1st CA</th>
                <th className="px-2 py-2 text-center">2nd CA</th>
                <th className="px-2 py-2 text-center">3rd CA</th>
                <th className="px-2 py-2 text-center">Exam</th>
                <th className="px-2 py-2 text-center bg-slate-200 text-slate-800 font-bold border-l">Total</th>
                <th className="px-2 py-2 text-center bg-slate-200 text-slate-800 font-bold">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {students.map(student => {
                const s = scores[student.id] || { firstCA: '', secondCA: '', thirdCA: '', exam: '' };
                const total = (Number(s.firstCA)||0) + (Number(s.secondCA)||0) + (Number(s.thirdCA)||0) + (Number(s.exam)||0);
                const grade = getGrade(total);

                return (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2">
                      <div className="font-medium text-[#0A1F44]">{student.fullName}</div>
                      <div className="text-xs text-slate-500">{student.admissionNo}</div>
                    </td>
                    <td className="px-2 py-2 border-l">
                      <input type="number" min="0" max="10" value={s.firstCA} onChange={e => handleScoreChange(student.id, 'firstCA', e.target.value)} className="w-14 border border-slate-300 rounded px-2 py-1 text-center focus:outline-none focus:border-[#0A1F44]" />
                    </td>
                    <td className="px-2 py-2">
                      <input type="number" min="0" max="10" value={s.secondCA} onChange={e => handleScoreChange(student.id, 'secondCA', e.target.value)} className="w-14 border border-slate-300 rounded px-2 py-1 text-center focus:outline-none focus:border-[#0A1F44]" />
                    </td>
                    <td className="px-2 py-2">
                      <input type="number" min="0" max="10" value={s.thirdCA} onChange={e => handleScoreChange(student.id, 'thirdCA', e.target.value)} className="w-14 border border-slate-300 rounded px-2 py-1 text-center focus:outline-none focus:border-[#0A1F44]" />
                    </td>
                    <td className="px-2 py-2">
                      <input type="number" min="0" max="70" value={s.exam} onChange={e => handleScoreChange(student.id, 'exam', e.target.value)} className="w-16 border border-slate-300 rounded px-2 py-1 text-center focus:outline-none focus:border-[#0A1F44]" />
                    </td>
                    <td className="px-2 py-2 text-center font-bold bg-slate-100 border-l">{total || '-'}</td>
                    <td className={`px-2 py-2 text-center font-bold bg-slate-100 ${
                      grade.startsWith('A') ? 'text-green-600' :
                      grade.startsWith('B') ? 'text-blue-600' :
                      grade.startsWith('C') ? 'text-yellow-600' :
                      grade.startsWith('D') || grade.startsWith('E') ? 'text-orange-500' :
                      grade === 'F9' ? 'text-red-600' : 'text-slate-400'
                    }`}>{grade}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Teacher Remark: Dropdown + Manual Input */}
      {selectedAssignment && students.length > 0 && (
        <div className="bg-white p-4 border rounded-lg shadow-sm">
          <label className="block text-sm font-medium mb-2">Teacher's Remark</label>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Quick Select (Optional)</label>
              <select 
                onChange={(e) => setTeacherRemark(e.target.value)}
                className="w-full border rounded-md px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1F44]"
              >
                <option value="">Select a preset remark...</option>
                <option value="An excellent performance. Keep it up!">Excellent</option>
                <option value="A very good result. You can do better.">Very Good</option>
                <option value="A good result. Keep working hard.">Good</option>
                <option value="Fair result. You need to improve.">Fair</option>
                <option value="Poor result. More effort is required.">Poor</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 mb-1">Or Type Manually</label>
              <textarea 
                value={teacherRemark}
                onChange={e => setTeacherRemark(e.target.value)}
                placeholder="Type a custom remark for this class..."
                className="w-full border rounded-md px-3 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-[#0A1F44]"
              />
            </div>
          </div>
        </div>
      )}

      {message && (
        <div className={`p-3 rounded-md text-sm ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
          {message.text}
        </div>
      )}

      {selectedAssignment && students.length > 0 && (
        <div className="flex justify-end pt-4 sticky bottom-4">
          <button onClick={onSubmit} disabled={loading} className="flex items-center gap-2 bg-[#0A1F44] text-white px-6 py-3 rounded-md font-medium hover:bg-opacity-90 disabled:opacity-50 transition shadow-lg">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            {loading ? 'Saving...' : 'Save Scores as Draft'}
          </button>
        </div>
      )}
    </div>
  );
}