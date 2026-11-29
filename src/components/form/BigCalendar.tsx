'use client';

import { Calendar, momentLocalizer, View, Views } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useState } from 'react';

const localizer = momentLocalizer(moment);

const BigCalendar = ({
  data,
}: {
  data: { title: string; start: Date; end: Date }[];
}) => {
  const [view, setView] = useState<View>(Views.WORK_WEEK);

  const handleOnChangeView = (selectedView: View) => {
    setView(selectedView);
  };

  return (
    <div className="h-full w-full custom-calendar">
      <Calendar
        localizer={localizer}
        events={data}
        startAccessor="start"
        endAccessor="end"
        views={['work_week', 'day']}
        view={view}
        style={{ height: '100%' }}
        onView={handleOnChangeView}
        min={new Date(2025, 1, 0, 8, 0, 0)}
        max={new Date(2025, 1, 0, 17, 0, 0)}
      />
      <style jsx global>{`
        .custom-calendar .rbc-calendar {
          font-family: inherit;
        }
        .custom-calendar .rbc-header {
          padding: 10px 0;
          background-color: #f8fafc;
          font-weight: 600;
          color: #0A1F44;
        }
        .custom-calendar .rbc-event {
          background-color: #0A1F44 !important;
          border-radius: 4px;
          padding: 4px 8px;
        }
        .custom-calendar .rbc-today {
          background-color: #f1f5f9;
        }
      `}</style>
    </div>
  );
};

export default BigCalendar;