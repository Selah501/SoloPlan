import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { hasCompletedOnboarding } from '../services/storage';
import OnboardingScreen from '../screens/OnboardingScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ScheduleFormScreen from '../screens/ScheduleFormScreen';
import ScheduleDetailScreen from '../screens/ScheduleDetailScreen';

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
    const [initialRoute, setInitialRoute] = useState<'Onboarding' | 'Dashboard' | null>(null);

    useEffect(() => {
        checkOnboarding();
    }, []);

    const checkOnboarding = async () => {
        const completed = await hasCompletedOnboarding();
        setInitialRoute(completed ? 'Dashboard' : 'Onboarding');
    };

    if (!initialRoute) {
        return null; // Or a loading screen
    }

    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName={initialRoute}
                screenOptions={{
                    headerShown: false,
                    cardStyle: { backgroundColor: 'white' },
                }}
            >
                <Stack.Screen name="Onboarding" component={OnboardingScreen} />
                <Stack.Screen name="Dashboard" component={DashboardScreen} />
                <Stack.Screen name="ScheduleForm" component={ScheduleFormScreen} />
                <Stack.Screen name="ScheduleDetail" component={ScheduleDetailScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
