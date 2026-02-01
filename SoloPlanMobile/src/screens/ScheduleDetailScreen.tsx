import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { RootStackParamList, Schedule } from '../types';
import { loadSchedules, saveSchedules } from '../services/storage';
import { CATEGORY_STYLES, REMINDER_OPTIONS } from '../constants';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

type ScheduleDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ScheduleDetail'>;
type ScheduleDetailScreenRouteProp = RouteProp<RootStackParamList, 'ScheduleDetail'>;

interface ScheduleDetailScreenProps {
    navigation: ScheduleDetailScreenNavigationProp;
    route: ScheduleDetailScreenRouteProp;
}

const ScheduleDetailScreen: React.FC<ScheduleDetailScreenProps> = ({ navigation, route }) => {
    const { scheduleId } = route.params;
    const [schedule, setSchedule] = useState<Schedule | null>(null);
    const [schedules, setSchedules] = useState<Schedule[]>([]);

    useEffect(() => {
        loadData();
    }, [scheduleId]);

    const loadData = async () => {
        const data = await loadSchedules();
        setSchedules(data);
        const found = data.find(s => s.id === scheduleId);
        if (found) {
            setSchedule(found);
        } else {
            navigation.goBack();
        }
    };

    const handleToggleComplete = async () => {
        if (!schedule) return;

        const updatedSchedules = schedules.map(s =>
            s.id === scheduleId ? { ...s, isCompleted: !s.isCompleted } : s
        );
        await saveSchedules(updatedSchedules);
        setSchedule({ ...schedule, isCompleted: !schedule.isCompleted });
    };

    const handleDelete = () => {
        Alert.alert(
            '일정 삭제',
            '정말 삭제하시겠습니까?',
            [
                { text: '취소', style: 'cancel' },
                {
                    text: '삭제',
                    style: 'destructive',
                    onPress: async () => {
                        const updatedSchedules = schedules.filter(s => s.id !== scheduleId);
                        await saveSchedules(updatedSchedules);
                        navigation.goBack();
                    },
                },
            ]
        );
    };

    const handleEdit = () => {
        navigation.navigate('ScheduleForm', { scheduleId });
    };

    if (!schedule) {
        return <View style={styles.container} />;
    }

    const style = CATEGORY_STYLES[schedule.category];

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="chevron-left" size={24} color={colors.darkText} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>상세 일정</Text>
                <TouchableOpacity onPress={handleEdit}>
                    <Text style={styles.editButton}>수정</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Title Section */}
                <View style={styles.titleSection}>
                    <View style={[styles.iconContainer, { backgroundColor: style.color }]}>
                        <Icon name={style.icon} size={32} color={colors.white} />
                    </View>
                    <View style={styles.titleContent}>
                        <View style={styles.categoryBadge}>
                            <Text style={[styles.categoryBadgeText, { color: style.color }]}>
                                {schedule.category}
                            </Text>
                        </View>
                        <Text style={styles.title}>{schedule.title}</Text>
                    </View>
                </View>

                {/* Details Card */}
                <View style={styles.detailsCard}>
                    <View style={styles.detailRow}>
                        <View style={[styles.detailIcon, { backgroundColor: `${colors.primary}20` }]}>
                            <Icon name="calendar" size={20} color={colors.primary} />
                        </View>
                        <View>
                            <Text style={styles.detailLabel}>날짜</Text>
                            <Text style={styles.detailValue}>
                                {format(new Date(schedule.date), 'yyyy년 MM월 dd일 (EEEE)', { locale: ko })}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <View style={[styles.detailIcon, { backgroundColor: `${colors.secondary}20` }]}>
                            <Icon name="clock-outline" size={20} color={colors.secondary} />
                        </View>
                        <View>
                            <Text style={styles.detailLabel}>시간</Text>
                            <Text style={styles.detailValue}>
                                {schedule.startTime} - {schedule.endTime}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <View style={[styles.detailIcon, { backgroundColor: `${colors.warning}20` }]}>
                            <Icon name="bell" size={20} color={colors.warning} />
                        </View>
                        <View>
                            <Text style={styles.detailLabel}>알림</Text>
                            <Text style={styles.detailValue}>
                                {REMINDER_OPTIONS.find(o => o.value === schedule.reminder)?.label}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Notes */}
                {schedule.notes && (
                    <View style={styles.notesCard}>
                        <Text style={styles.notesLabel}>메모</Text>
                        <Text style={styles.notesText}>{schedule.notes}</Text>
                    </View>
                )}
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.completeButton,
                        schedule.isCompleted && styles.completedButton,
                    ]}
                    onPress={handleToggleComplete}
                >
                    {schedule.isCompleted && (
                        <Icon name="check" size={24} color={colors.success} />
                    )}
                    <Text
                        style={[
                            styles.completeButtonText,
                            schedule.isCompleted && styles.completedButtonText,
                        ]}
                    >
                        {schedule.isCompleted ? '완료됨' : '완료 처리하기'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                    <Icon name="trash-can" size={24} color={colors.danger} />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        backgroundColor: colors.white,
        paddingHorizontal: spacing.lg,
        paddingTop: 48,
        paddingBottom: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    backButton: {
        padding: spacing.sm,
        marginLeft: -spacing.sm,
    },
    headerTitle: {
        fontSize: fontSize.lg,
        fontWeight: '700',
        color: colors.darkText,
    },
    editButton: {
        fontSize: fontSize.md,
        fontWeight: '700',
        color: colors.primary,
    },
    content: {
        flex: 1,
        padding: spacing.lg,
    },
    titleSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        marginBottom: spacing.lg,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    titleContent: {
        flex: 1,
    },
    categoryBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.full,
        backgroundColor: `${colors.primary}10`,
        marginBottom: 4,
    },
    categoryBadgeText: {
        fontSize: fontSize.xs,
        fontWeight: '700',
    },
    title: {
        fontSize: fontSize.xxl,
        fontWeight: '700',
        color: colors.darkText,
    },
    detailsCard: {
        backgroundColor: colors.white,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        gap: spacing.lg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        marginBottom: spacing.lg,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },
    detailIcon: {
        width: 40,
        height: 40,
        borderRadius: borderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
    },
    detailLabel: {
        fontSize: fontSize.xs,
        fontWeight: '700',
        color: colors.medText,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 2,
    },
    detailValue: {
        fontSize: fontSize.md,
        fontWeight: '700',
        color: colors.darkText,
    },
    notesCard: {
        backgroundColor: colors.white,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    notesLabel: {
        fontSize: fontSize.xs,
        fontWeight: '700',
        color: colors.medText,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: spacing.md,
    },
    notesText: {
        fontSize: fontSize.md,
        color: colors.darkText,
        lineHeight: 24,
    },
    footer: {
        flexDirection: 'row',
        padding: spacing.lg,
        backgroundColor: colors.white,
        gap: spacing.md,
    },
    completeButton: {
        flex: 1,
        height: 56,
        backgroundColor: colors.primary,
        borderRadius: borderRadius.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    completedButton: {
        backgroundColor: `${colors.success}20`,
    },
    completeButtonText: {
        fontSize: fontSize.lg,
        fontWeight: '700',
        color: colors.white,
    },
    completedButtonText: {
        color: colors.success,
    },
    deleteButton: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.lg,
        backgroundColor: `${colors.danger}20`,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default ScheduleDetailScreen;
