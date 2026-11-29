import CountChart from './CountChart';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { Users } from 'lucide-react';

const CountChartContainer = async () => {
  const { schoolId } = await requireAdmin();

  // Fetch counts using your 'gender' field
  const totalStudents = await db.student.count({ where: { schoolId } });
  const boys = await db.student.count({ where: { schoolId, gender: 'Male' } });
  const girls = await db.student.count({ where: { schoolId, gender: 'Female' } });

  // Prevent division by zero
  const safeTotal = totalStudents || 1;

  return (
    <div className="bg-white rounded-xl w-full h-full p-6 shadow-sm border border-slate-200">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg font-bold text-[#0A1F44]">Student Demographics</h1>
        <div className="p-2 bg-slate-50 rounded-full">
           <Users className="h-5 w-5 text-slate-400" />
        </div>
      </div>
      
      <CountChart boys={boys} girls={girls} />
      
      <div className="flex justify-center gap-16 mt-4">
        <div className="flex flex-col items-center gap-1">
          <div className="w-4 h-4 bg-[#0A1F44] rounded-full" />
          <h1 className="font-bold text-lg text-[#0A1F44]">{boys}</h1>
          <h2 className="text-xs text-slate-500 font-medium">
            Boys ({Math.round((boys / safeTotal) * 100)}%)
          </h2>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="w-4 h-4 bg-[#3b82f6] rounded-full" />
          <h1 className="font-bold text-lg text-[#0A1F44]">{girls}</h1>
          <h2 className="text-xs text-slate-500 font-medium">
            Girls ({Math.round((girls / safeTotal) * 100)}%)
          </h2>
        </div>
      </div>
    </div>
  );
};

export default CountChartContainer;