
import { Schedule } from '../types';

const STORAGE_KEY = 'soloplan_data_v1';

export const saveSchedules = (schedules: Schedule[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
};

export const loadSchedules = (): Schedule[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const clearAllData = () => {
  localStorage.removeItem(STORAGE_KEY);
};
