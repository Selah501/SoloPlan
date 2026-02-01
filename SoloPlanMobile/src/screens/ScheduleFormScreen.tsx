import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Schedule, Category } from '../types';
import { loadSchedules, saveSchedules } from '../services/storage';
import { CATEGORY_STYLES, REMINDER_OPTIONS } from '../constants';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

type ScheduleFormScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ScheduleForm'>;
type ScheduleFormScreenRouteProp = RouteProp<RootStackParamList, 'ScheduleForm'>;

interface ScheduleFormScreenProps {
    navigation: ScheduleFormScreenNavigationProp;
    route: ScheduleFormScreenRouteProp;
}

const ScheduleFormScreen: React.FC<ScheduleFormScreenProps> = ({ navigation, route }) => {
    const scheduleId = route.params?.scheduleId;
    const passedDate = route.params?.date;
    const [schedules, setSchedules] = useState<Schedule[]>([]);

    const [title, setTitle] = useState('');
    const [category, setCategory] = useState<Category>(Category.MEETING);
    const [startTime, setStartTime] = useState('14:00');
    const [endTime, setEndTime] = useState('15:00');
    const [reminder, setReminder] = useState('30min');
    const [notes, setNotes] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const data = await loadSchedules();
        setSchedules(data);

        if (scheduleId) {
            const schedule = data.find(s => s.id === scheduleId);
            if (schedule) {
                setTitle(schedule.title);
                setCategory(schedule.category);
                setStartTime(schedule.startTime);
                setEndTime(schedule.endTime);
                setReminder(schedule.reminder);
                setNotes(schedule.notes || '');
            }
        }
    };

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('알림', '일정 제목을 입력해주세요.');
            return;
        }

        if (scheduleId) {
            // Update
            const updatedSchedules = schedules.map(s =>
                s.id === scheduleId
                    ? { ...s, title, category, startTime, endTime, reminder, notes }
                    : s
            );
            await saveSchedules(updatedSchedules);
        } else {
            // Create
            const newSchedule: Schedule = {
                id: Date.now().toString(),
                title,
                date: passedDate || new Date().toISOString(),
                startTime,
                endTime,
                category,
                reminder,
                notes,
                isCompleted: false,
            };
            await saveSchedules([...schedules, newSchedule]);
        }

        navigation.goBack();
    };

    const handleDelete = async () => {
        if (!scheduleId) return;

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

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="chevron-left" size={24} color={colors.darkText} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {scheduleId ? '일정 수정' : '새 일정 추가'}
                </Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Title Input */}
                <View style={styles.section}>
                    <Text style={styles.label}>일정 제목</Text>
                    <TextInput
                        style={styles.input}
                        value={title}
                        onChangeText={setTitle}
                        placeholder="예: 고객 미팅, 시장 조사 등"
                        placeholderTextColor={colors.medText}
                    />
                </View>

                {/* Category Picker */}
                <View style={styles.section}>
                    <Text style={styles.label}>카테고리</Text>
                    <View style={styles.categoryGrid}>
                        {Object.values(Category).map(cat => {
                            const isSelected = category === cat;
                            const style = CATEGORY_STYLES[cat];
                            return (
                                <TouchableOpacity
                                    key={cat}
                                    style={[
                                        styles.categoryButton,
                                        isSelected && { backgroundColor: style.color, borderColor: style.color },
                                    ]}
                                    onPress={() => setCategory(cat)}
                                >
                                    <Icon
                                        name={style.icon}
                                        size={20}
                                        color={isSelected ? colors.white : style.color}
                                    />
                                    <Text
                                        style={[
                                            styles.categoryText,
                                            isSelected && styles.categoryTextSelected,
                                        ]}
                                    >
                                        {cat}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Time Picker */}
                <View style={styles.section}>
                    <Text style={styles.label}>시간 설정</Text>
                    <View style={styles.timeCard}>
                        <View style={styles.timeRow}>
                            <Text style={styles.timeLabel}>시작 시간</Text>
                            <TextInput
                                style={styles.timeInput}
                                value={startTime}
                                onChangeText={setStartTime}
                                placeholder="14:00"
                                placeholderTextColor={colors.medText}
                            />
                        </View>
                        <View style={styles.timeDivider} />
                        <View style={styles.timeRow}>
                            <Text style={styles.timeLabel}>종료 시간</Text>
                            <TextInput
                                style={styles.timeInput}
                                value={endTime}
                                onChangeText={setEndTime}
                                placeholder="15:00"
                                placeholderTextColor={colors.medText}
                            />
                        </View>
                    </View>
                </View>

                {/* Reminder */}
                <View style={styles.section}>
                    <Text style={styles.label}>알림</Text>
                    <View style={styles.reminderRow}>
                        {REMINDER_OPTIONS.map(opt => (
                            <TouchableOpacity
                                key={opt.value}
                                style={[
                                    styles.reminderButton,
                                    reminder === opt.value && styles.reminderButtonActive,
                                ]}
                                onPress={() => setReminder(opt.value)}
                            >
                                <Text
                                    style={[
                                        styles.reminderText,
                                        reminder === opt.value && styles.reminderTextActive,
                                    ]}
                                >
                                    {opt.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Notes */}
                <View style={styles.section}>
                    <Text style={styles.label}>메모 (선택)</Text>
                    <TextInput
                        style={styles.notesInput}
                        value={notes}
                        onChangeText={setNotes}
                        placeholder="상세 내용을 입력하세요..."
                        placeholderTextColor={colors.medText}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                    />
                </View>
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
                {scheduleId && (
                    <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                        <Icon name="trash-can" size={24} color={colors.danger} />
                    </TouchableOpacity>
                )}
                <TouchableOpacity
                    style={[styles.saveButton, scheduleId && { flex: 1 }]}
                    onPress={handleSave}
                >
                    <Text style={styles.saveButtonText}>저장하기</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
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
    content: {
        flex: 1,
        padding: spacing.lg,
    },
    section: {
        marginBottom: spacing.xl,
    },
    label: {
        fontSize: fontSize.xs,
        fontWeight: '700',
        color: colors.medText,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: spacing.sm,
        marginLeft: 4,
    },
    input: {
        height: 56,
        backgroundColor: colors.white,
        paddingHorizontal: spacing.md,
        borderRadius: borderRadius.lg,
        fontSize: fontSize.lg,
        fontWeight: '500',
        color: colors.darkText,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
    },
    categoryButton: {
        flex: 1,
        minWidth: '45%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.white,
        borderWidth: 2,
        borderColor: colors.gray100,
    },
    categoryText: {
        fontSize: fontSize.md,
        fontWeight: '700',
        color: colors.darkText,
    },
    categoryTextSelected: {
        color: colors.white,
    },
    timeCard: {
        backgroundColor: colors.white,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    timeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.xs,
    },
    timeLabel: {
        fontSize: fontSize.sm,
        fontWeight: '500',
        color: colors.darkText,
    },
    timeInput: {
        backgroundColor: colors.background,
        borderRadius: borderRadius.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        fontSize: fontSize.md,
        fontWeight: '700',
        color: colors.darkText,
    },
    timeDivider: {
        height: 1,
        backgroundColor: colors.gray100,
        marginVertical: spacing.xs,
    },
    reminderRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    reminderButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.gray100,
    },
    reminderButtonActive: {
        backgroundColor: colors.secondary,
        borderColor: colors.secondary,
    },
    reminderText: {
        fontSize: fontSize.sm,
        fontWeight: '500',
        color: colors.medText,
    },
    reminderTextActive: {
        color: colors.white,
    },
    notesInput: {
        minHeight: 120,
        backgroundColor: colors.white,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        fontSize: fontSize.md,
        color: colors.darkText,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    footer: {
        flexDirection: 'row',
        padding: spacing.lg,
        backgroundColor: colors.white,
        gap: spacing.md,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 4,
    },
    deleteButton: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.lg,
        backgroundColor: `${colors.danger}20`,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButton: {
        height: 56,
        flexGrow: 1,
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
    saveButtonText: {
        fontSize: fontSize.lg,
        fontWeight: '700',
        color: colors.white,
    },
});

export default ScheduleFormScreen;
