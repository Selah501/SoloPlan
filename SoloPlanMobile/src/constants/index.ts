import { Category } from '../types';
import { colors } from '../theme/colors';

export const CATEGORY_STYLES = {
    [Category.MEETING]: {
        color: colors.primary,
        icon: 'briefcase',
    },
    [Category.WORK]: {
        color: colors.secondary,
        icon: 'hammer-wrench',
    },
    [Category.PERSONAL]: {
        color: colors.success,
        icon: 'account',
    },
    [Category.OTHER]: {
        color: colors.medText,
        icon: 'dots-horizontal',
    },
};

export const ONBOARDING_SLIDES = [
    {
        title: '일정 등록',
        description: '간편하게 일정을 등록하고 관리하세요. 1인 기업가에게 최적화된 인터페이스를 제공합니다.',
        icon: 'calendar',
    },
    {
        title: '스마트 알림',
        description: '중요한 미팅을 놓치지 않도록 적절한 타이밍에 알려드립니다.',
        icon: 'bell',
    },
    {
        title: '목표 추적',
        description: '당신의 비즈니스 목표를 설정하고 달성률을 한눈에 파악하세요.',
        icon: 'target',
    },
];

export const REMINDER_OPTIONS = [
    { label: '5분 전', value: '5min' },
    { label: '15분 전', value: '15min' },
    { label: '30분 전', value: '30min' },
    { label: '1시간 전', value: '1hour' },
    { label: '1일 전', value: '1day' },
];
