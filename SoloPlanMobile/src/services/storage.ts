import AsyncStorage from '@react-native-async-storage/async-storage';
import { Schedule } from '../types';

const STORAGE_KEY = 'soloplan_data_v1';
const ONBOARDING_KEY = 'soloplan_onboarded';

export const saveSchedules = async (schedules: Schedule[]): Promise<void> => {
    try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
    } catch (error) {
        console.error('Error saving schedules:', error);
    }
};

export const loadSchedules = async (): Promise<Schedule[]> => {
    try {
        const data = await AsyncStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error loading schedules:', error);
        return [];
    }
};

export const clearAllData = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Error clearing data:', error);
    }
};

export const setOnboardingComplete = async (): Promise<void> => {
    try {
        await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch (error) {
        console.error('Error setting onboarding:', error);
    }
};

export const hasCompletedOnboarding = async (): Promise<boolean> => {
    try {
        const value = await AsyncStorage.getItem(ONBOARDING_KEY);
        return value === 'true';
    } catch (error) {
        console.error('Error checking onboarding:', error);
        return false;
    }
};
