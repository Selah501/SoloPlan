
import React from 'react';
import { Schedule, Category } from '../types';
import { CATEGORY_STYLES } from '../constants';
import { Clock } from 'lucide-react';

interface ScheduleItemProps {
  schedule: Schedule;
  onClick: (id: string) => void;
}

const ScheduleItem: React.FC<ScheduleItemProps> = ({ schedule, onClick }) => {
  const style = CATEGORY_STYLES[schedule.category];

  return (
    <div 
      onClick={() => onClick(schedule.id)}
      className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 active:scale-95 transition-transform cursor-pointer"
    >
      <div className={`w-12 h-12 rounded-xl ${style.color} flex items-center justify-center text-white shrink-0`}>
        {style.icon}
      </div>
      <div className="flex-1 overflow-hidden">
        <h3 className={`text-base font-bold text-darkText truncate ${schedule.isCompleted ? 'line-through opacity-50' : ''}`}>
          {schedule.title}
        </h3>
        <div className="flex items-center gap-1 text-xs text-medText mt-1">
          <Clock size={12} />
          <span>{schedule.startTime} - {schedule.endTime}</span>
          <span className="mx-1">•</span>
          <span>{schedule.category}</span>
        </div>
      </div>
      {schedule.isCompleted && (
        <div className="text-success font-bold text-xs bg-success/10 px-2 py-1 rounded-full">
          완료
        </div>
      )}
    </div>
  );
};

export default ScheduleItem;
