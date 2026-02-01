import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

interface ToastProps {
    message: string;
    isVisible: boolean;
    onClose: () => void;
    type?: 'success' | 'error';
}

const Toast: React.FC<ToastProps> = ({
    message,
    isVisible,
    onClose,
    type = 'success'
}) => {
    const opacity = React.useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isVisible) {
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.delay(2700),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start(() => {
                onClose();
            });
        }
    }, [isVisible, onClose, opacity]);

    if (!isVisible) return null;

    return (
        <Animated.View style={[styles.container, { opacity }]}>
            <View style={styles.content}>
                {type === 'success' && (
                    <Text style={styles.checkmark}>✓</Text>
                )}
                <Text style={styles.message}>{message}</Text>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 100,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 1000,
    },
    content: {
        backgroundColor: colors.darkText,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.full,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    checkmark: {
        color: colors.success,
        fontSize: fontSize.md,
        fontWeight: '700',
    },
    message: {
        color: colors.white,
        fontSize: fontSize.sm,
        fontWeight: '500',
    },
});

export default Toast;
