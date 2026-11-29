import BigCalendar from './BigCalendar';

const BigCalendarContainer = async () => {
  // NOTE: Your database doesn't have a Lesson table yet.
  // This is mock data so the calendar renders.
  // To make it real, add a Lesson model to your schema and fetch it here.
  
  const mockLessons = [
    {
      name: 'Mathematics',
      startTime: new Date(new Date().setHours(9, 0, 0, 0)),
      endTime: new Date(new Date().setHours(10, 30, 0, 0)),
    },
    {
      name: 'English Language',
      startTime: new Date(new Date().setHours(11, 0, 0, 0)),
      endTime: new Date(new Date().setHours(12, 30, 0, 0)),
    },
    {
      name: 'Basic Science',
      startTime: new Date(new Date().setDate(new Date().getDate() + 1)),
      endTime: new Date(new Date().setDate(new Date().getDate() + 1)),
    },
  ];

  const data = mockLessons.map((lesson) => ({
    title: lesson.name,
    start: lesson.startTime,
    end: lesson.endTime,
  }));

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-[600px]">
      <h2 className="text-lg font-bold text-[#0A1F44] mb-4">Weekly Timetable</h2>
      <div className="h-[calc(100%-3rem)]">
        <BigCalendar data={data} />
      </div>
    </div>
  );
};

export default BigCalendarContainer;