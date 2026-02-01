import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { ONBOARDING_SLIDES } from '../constants';
import { setOnboardingComplete } from '../services/storage';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

type OnboardingScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Onboarding'>;

interface OnboardingScreenProps {
    navigation: OnboardingScreenNavigationProp;
}

const { width } = Dimensions.get('window');

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation }) => {
    const [currentStep, setCurrentStep] = useState(0);

    const handleNext = async () => {
        if (currentStep < ONBOARDING_SLIDES.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            await setOnboardingComplete();
            navigation.replace('Dashboard');
        }
    };

    const handleSkip = async () => {
        await setOnboardingComplete();
        navigation.replace('Dashboard');
    };

    const slide = ONBOARDING_SLIDES[currentStep];

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Icon name={slide.icon} size={80} color={colors.primary} />
                </View>
                <Text style={styles.title}>{slide.title}</Text>
                <Text style={styles.description}>{slide.description}</Text>
                <View style={styles.indicators}>
                    {ONBOARDING_SLIDES.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.indicator,
                                index === currentStep && styles.activeIndicator,
                            ]}
                        />
                    ))}
                </View>
            </View>
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.nextButton}
                    onPress={handleNext}
                    activeOpacity={0.8}
                >
                    <Text style={styles.nextButtonText}>
                        {currentStep === ONBOARDING_SLIDES.length - 1 ? '시작하기' : '다음'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                    <Text style={styles.skipButtonText}>건너뛰기</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.xl,
    },
    iconContainer: {
        width: 160,
        height: 160,
        borderRadius: borderRadius.full,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xxl,
    },
    title: {
        fontSize: fontSize.xxxl,
        fontWeight: '700',
        color: colors.primary,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    description: {
        fontSize: fontSize.md,
        color: colors.medText,
        textAlign: 'center',
        lineHeight: 24,
    },
    indicators: {
        flexDirection: 'row',
        gap: spacing.sm,
        marginTop: spacing.xxl,
    },
    indicator: {
        width: 8,
        height: 8,
        borderRadius: borderRadius.full,
        backgroundColor: colors.gray200,
    },
    activeIndicator: {
        width: 24,
        backgroundColor: colors.primary,
    },
    footer: {
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.xxl,
        gap: spacing.md,
    },
    nextButton: {
        height: 56,
        backgroundColor: colors.primary,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    nextButtonText: {
        fontSize: fontSize.lg,
        fontWeight: '700',
        color: colors.white,
    },
    skipButton: {
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    skipButtonText: {
        fontSize: fontSize.sm,
        fontWeight: '500',
        color: colors.medText,
    },
});

export default OnboardingScreen;
