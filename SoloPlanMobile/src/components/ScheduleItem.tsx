import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Schedule } from '../types';
import { CATEGORY_STYLES } from '../constants';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

interface ScheduleItemProps {
    schedule: Schedule;
    onPress: (id: string) => void;
}

const ScheduleItem: React.FC<ScheduleItemProps> = ({ schedule, onPress }) => {
    const style = CATEGORY_STYLES[schedule.category];

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={() => onPress(schedule.id)}
            activeOpacity={0.7}
        >
            <View style={[styles.iconContainer, { backgroundColor: style.color }]}>
                <Icon name={style.icon} size={20} color={colors.white} />
            </View>
            <View style={styles.content}>
                <Text
                    style={[
                        styles.title,
                        schedule.isCompleted && styles.completedTitle,
                    ]}
                    numberOfLines={1}
                >
                    {schedule.title}
                </Text>
                <View style={styles.metaRow}>
                    <Icon name="clock-outline" size={12} color={colors.medText} />
                    <Text style={styles.metaText}>
                        {schedule.startTime} - {schedule.endTime}
                    </Text>
                    <Text style={styles.metaDivider}>•</Text>
                    <Text style={styles.metaText}>{schedule.category}</Text>
                </View>
            </View>
            {schedule.isCompleted && (
                <View style={styles.completedBadge}>
                    <Text style={styles.completedText}>완료</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
        borderWidth: 1,
        borderColor: colors.gray100,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: fontSize.md,
        fontWeight: '700',
        color: colors.darkText,
    },
    completedTitle: {
        textDecorationLine: 'line-through',
        opacity: 0.5,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    metaText: {
        fontSize: fontSize.xs,
        color: colors.medText,
    },
    metaDivider: {
        fontSize: fontSize.xs,
        color: colors.medText,
        marginHorizontal: 4,
    },
    completedBadge: {
        backgroundColor: `${colors.success}20`,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: borderRadius.full,
    },
    completedText: {
        fontSize: fontSize.xs,
        fontWeight: '700',
        color: colors.success,
    },
});

export default ScheduleItem;
