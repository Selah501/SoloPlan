export enum Category {
    MEETING = '미팅',
    WORK = '작업',
    PERSONAL = '개인',
    OTHER = '기타'
}

export interface Schedule {
    id: string;
    title: string;
    date: string; // ISO format
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    category: Category;
    reminder: string; // '5min', '15min', '30min', '1hour', '1day'
    notes?: string;
    isCompleted: boolean;
}

export type ViewMode = 'onboarding' | 'dashboard' | 'form' | 'detail';

export interface AppState {
    view: ViewMode;
    schedules: Schedule[];
    selectedDate: Date;
    activeScheduleId: string | null;
    onboardingStep: number;
}

// React Navigation 타입 정의
export type RootStackParamList = {
    Onboarding: undefined;
    Dashboard: undefined;
    ScheduleForm: { scheduleId?: string; date?: string };
    ScheduleDetail: { scheduleId: string };
};
