
import React from 'react';
import { Briefcase, User, Wrench, MoreHorizontal, Bell, Calendar, Target } from 'lucide-react';
import { Category } from './types';

export const CATEGORY_STYLES = {
  [Category.MEETING]: {
    color: 'bg-primary',
    textColor: 'text-white',
    dotColor: '#2C3E50',
    icon: <Briefcase size={16} />
  },
  [Category.WORK]: {
    color: 'bg-secondary',
    textColor: 'text-white',
    dotColor: '#E67E22',
    icon: <Wrench size={16} />
  },
  [Category.PERSONAL]: {
    color: 'bg-success',
    textColor: 'text-white',
    dotColor: '#27AE60',
    icon: <User size={16} />
  },
  [Category.OTHER]: {
    color: 'bg-medText',
    textColor: 'text-white',
    dotColor: '#636E72',
    icon: <MoreHorizontal size={16} />
  }
};

export const ONBOARDING_SLIDES = [
  {
    title: "일정 등록",
    description: "간편하게 일정을 등록하고 관리하세요. 1인 기업가에게 최적화된 인터페이스를 제공합니다.",
    icon: <Calendar size={80} className="text-primary" />,
    image: "https://picsum.photos/seed/calendar/400/400"
  },
  {
    title: "스마트 알림",
    description: "중요한 미팅을 놓치지 않도록 적절한 타이밍에 알려드립니다.",
    icon: <Bell size={80} className="text-secondary" />,
    image: "https://picsum.photos/seed/notif/400/400"
  },
  {
    title: "목표 추적",
    description: "당신의 비즈니스 목표를 설정하고 달성률을 한눈에 파악하세요.",
    icon: <Target size={80} className="text-success" />,
    image: "https://picsum.photos/seed/goal/400/400"
  }
];

export const REMINDER_OPTIONS = [
  { label: '5분 전', value: '5min' },
  { label: '15분 전', value: '15min' },
  { label: '30분 전', value: '30min' },
  { label: '1시간 전', value: '1hour' },
  { label: '1일 전', value: '1day' }
];
