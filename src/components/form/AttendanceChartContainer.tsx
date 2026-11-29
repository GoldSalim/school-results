import AttendanceChart from "./AttendanceChart";
import { db } from "@/lib/db";
import { CalendarDays } from "lucide-react";

const AttendanceChartContainer = async ({ studentId }: { studentId: string }) => {
  
  // 1. Fetch the student's results that have attendance data recorded
  const results = await db.result.findMany({
    where: { 
      studentId: studentId,
      attendancePresent: { not: null },
      attendanceTotal: { not: null }
    },
    select: {
      attendancePresent: true,
      attendanceTotal: true,
      term: { select: { name: true } }
    },
    take: 5, // Get the last 5 terms
  });

  // 2. Map the database data to the chart format
  const data = results.map((res) => {
    const present = res.attendancePresent || 0;
    const total = res.attendanceTotal || 0;
    const absent = total - present;

    return {
      name: res.term.name.replace(" Term", ""), // e.g. "First Term" -> "First"
      present: present,
      absent: absent > 0 ? absent : 0,
    };
  });

  // Fallback if no attendance data exists yet
  const chartData = data.length > 0 ? data : [
    { name: "Term 1", present: 0, absent: 0 },
    { name: "Term 2", present: 0, absent: 0 },
    { name: "Term 3", present: 0, absent: 0 },
  ];

  return (
    <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm border border-slate-200 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold text-[#0A1F44]">Attendance Overview</h1>
        <div className="p-2 bg-slate-50 rounded-full">
          <CalendarDays className="h-5 w-5 text-slate-400" />
        </div>
      </div>
      
      <div className="flex-1 min-h-[300px]">
        <AttendanceChart data={chartData} />
      </div>
    </div>
  );
};

export default AttendanceChartContainer;