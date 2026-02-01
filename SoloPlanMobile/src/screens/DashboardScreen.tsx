import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    FlatList,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isToday, startOfWeek, endOfWeek, isSameMonth } from 'date-fns';
import { ko } from 'date-fns/locale';
import { RootStackParamList, Schedule, Category } from '../types';
import { loadSchedules, saveSchedules } from '../services/storage';
import ScheduleItem from '../components/ScheduleItem';
import Toast from '../components/Toast';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import { CATEGORY_STYLES } from '../constants';
import { GoogleGenAI, Type } from '@google/genai';
import { GEMINI_API_KEY } from '@env';

type DashboardScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;

interface DashboardScreenProps {
    navigation: DashboardScreenNavigationProp;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [toast, setToast] = useState({ message: '', visible: false });
    const [isAiLoading, setIsAiLoading] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const loadData = async () => {
        const data = await loadSchedules();
        setSchedules(data);
    };

    const showToast = (message: string) => {
        setToast({ message, visible: true });
    };

    const handleAddSchedule = () => {
        navigation.navigate('ScheduleForm', { date: selectedDate.toISOString() });
    };

    const currentMonthDays = useMemo(() => {
        const start = startOfWeek(startOfMonth(currentMonth));
        const end = endOfWeek(endOfMonth(currentMonth));
        return eachDayOfInterval({ start, end });
    }, [currentMonth]);

    const selectedDateSchedules = useMemo(() => {
        return schedules
            .filter(s => isSameDay(new Date(s.date), selectedDate))
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
    }, [schedules, selectedDate]);

    const handleAiSuggest = async () => {
        if (!GEMINI_API_KEY) {
            Alert.alert('알림', 'Gemini API 키를 설정해주세요.\n.env 파일에 GEMINI_API_KEY를 추가하세요.');
            return;
        }

        setIsAiLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.0-flash-exp',
                contents: `1인 기업가를 위한 오늘의 일정 3개를 추천해줘. JSON 형식으로 제목(title), 시작시간(startTime, HH:mm), 종료시간(endTime, HH:mm), 카테고리(category: 미팅, 작업, 개인 중 선택)를 포함해줘.`,
                config: {
                    responseMimeType: 'application/json',
                    responseSchema: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING },
                                startTime: { type: Type.STRING },
                                endTime: { type: Type.STRING },
                                category: { type: Type.STRING },
                            },
                        },
                    },
                },
            });

            const suggestions = JSON.parse(response.text || '[]');
            if (Array.isArray(suggestions)) {
                const newItems = suggestions.map((s: any, idx: number) => ({
                    id: `ai-${Date.now()}-${idx}`,
                    title: s.title,
                    date: selectedDate.toISOString(),
                    startTime: s.startTime,
                    endTime: s.endTime,
                    category: (Object.values(Category).includes(s.category as Category)
                        ? s.category
                        : Category.WORK) as Category,
                    reminder: '30min',
                    isCompleted: false,
                }));
                setSchedules(prev => [...prev, ...newItems]);
                showToast('AI가 추천 일정을 등록했습니다');
            }
        } catch (e) {
            console.error(e);
            Alert.alert('오류', 'AI 추천 생성 중 오류가 발생했습니다.');
        } finally {
            setIsAiLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerDate}>
                        {format(new Date(), 'M월 d일 (E)', { locale: ko })}
                    </Text>
                    <Text style={styles.headerSubtitle}>오늘의 스케줄</Text>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={handleAiSuggest}
                        disabled={isAiLoading}
                    >
                        {isAiLoading ? (
                            <ActivityIndicator size="small" color={colors.primary} />
                        ) : (
                            <Icon name="sparkles" size={20} color={colors.primary} />
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <Icon name="magnify" size={20} color={colors.darkText} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <Icon name="cog" size={20} color={colors.darkText} />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Calendar */}
                <View style={styles.calendarContainer}>
                    <View style={styles.calendarHeader}>
                        <Text style={styles.calendarMonth}>
                            {format(currentMonth, 'yyyy년 M월')}
                        </Text>
                        <View style={styles.calendarNav}>
                            <TouchableOpacity
                                onPress={() => setCurrentMonth(subMonths(currentMonth, 1))}
                                style={styles.navButton}
                            >
                                <Icon name="chevron-left" size={20} color={colors.darkText} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setCurrentMonth(addMonths(currentMonth, 1))}
                                style={styles.navButton}
                            >
                                <Icon name="chevron-right" size={20} color={colors.darkText} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.calendar}>
                        {/* Day headers */}
                        <View style={styles.weekRow}>
                            {['일', '월', '화', '수', '목', '금', '토'].map(d => (
                                <View key={d} style={styles.dayHeader}>
                                    <Text style={styles.dayHeaderText}>{d}</Text>
                                </View>
                            ))}
                        </View>

                        {/* Calendar days */}
                        <View style={styles.daysGrid}>
                            {currentMonthDays.map((day, i) => {
                                const isSel = isSameDay(day, selectedDate);
                                const isTodayDay = isToday(day);
                                const isSameMonthDay = isSameMonth(day, currentMonth);
                                const daySchedules = schedules.filter(s => isSameDay(new Date(s.date), day));

                                return (
                                    <TouchableOpacity
                                        key={i}
                                        style={styles.dayCell}
                                        onPress={() => setSelectedDate(day)}
                                    >
                                        <View
                                            style={[
                                                styles.dayButton,
                                                isSel && styles.selectedDay,
                                                isTodayDay && !isSel && styles.todayDay,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.dayText,
                                                    !isSameMonthDay && styles.otherMonthDay,
                                                    isSel && styles.selectedDayText,
                                                    isTodayDay && !isSel && styles.todayDayText,
                                                ]}
                                            >
                                                {format(day, 'd')}
                                            </Text>
                                        </View>
                                        {daySchedules.length > 0 && (
                                            <View style={styles.dayDots}>
                                                {daySchedules.slice(0, 3).map((s, idx) => (
                                                    <View
                                                        key={idx}
                                                        style={[
                                                            styles.dayDot,
                                                            { backgroundColor: CATEGORY_STYLES[s.category].color },
                                                        ]}
                                                    />
                                                ))}
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                </View>

                {/* Schedule List */}
                <View style={styles.scheduleSection}>
                    <View style={styles.scheduleSectionHeader}>
                        <Text style={styles.sectionTitle}>일정 리스트</Text>
                        <View style={styles.countBadge}>
                            <Text style={styles.countText}>{selectedDateSchedules.length}개</Text>
                        </View>
                    </View>

                    {selectedDateSchedules.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Icon name="calendar-blank" size={64} color={colors.gray300} />
                            <Text style={styles.emptyText}>아직 등록된 일정이 없습니다</Text>
                            <TouchableOpacity
                                onPress={handleAddSchedule}
                                style={styles.emptyButton}
                            >
                                <Text style={styles.emptyButtonText}>첫 일정 등록하기</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.scheduleList}>
                            {selectedDateSchedules.map(s => (
                                <ScheduleItem
                                    key={s.id}
                                    schedule={s}
                                    onPress={(id) => navigation.navigate('ScheduleDetail', { scheduleId: id })}
                                />
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity
                style={styles.fab}
                onPress={handleAddSchedule}
                activeOpacity={0.8}
            >
                <Icon name="plus" size={32} color={colors.white} />
            </TouchableOpacity>

            <Toast
                message={toast.message}
                isVisible={toast.visible}
                onClose={() => setToast({ ...toast, visible: false })}
            />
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
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    headerDate: {
        fontSize: fontSize.xl,
        fontWeight: '700',
        color: colors.primary,
    },
    headerSubtitle: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.medText,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    headerActions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: borderRadius.full,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollView: {
        flex: 1,
    },
    calendarContainer: {
        backgroundColor: colors.white,
        padding: spacing.lg,
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        marginBottom: spacing.lg,
    },
    calendarHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    calendarMonth: {
        fontSize: fontSize.lg,
        fontWeight: '700',
        color: colors.darkText,
    },
    calendarNav: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    navButton: {
        padding: 6,
    },
    calendar: {},
    weekRow: {
        flexDirection: 'row',
        marginBottom: spacing.md,
    },
    dayHeader: {
        flex: 1,
        alignItems: 'center',
    },
    dayHeaderText: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.medText,
    },
    daysGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dayCell: {
        width: '14.28%',
        alignItems: 'center',
        paddingVertical: spacing.xs,
    },
    dayButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: borderRadius.lg,
    },
    selectedDay: {
        backgroundColor: colors.primary,
    },
    todayDay: {
        backgroundColor: `${colors.secondary}20`,
    },
    dayText: {
        fontSize: fontSize.sm,
        fontWeight: '700',
        color: colors.darkText,
    },
    otherMonthDay: {
        color: colors.gray200,
    },
    selectedDayText: {
        color: colors.white,
    },
    todayDayText: {
        color: colors.secondary,
    },
    dayDots: {
        flexDirection: 'row',
        gap: 2,
        marginTop: 2,
    },
    dayDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
    },
    scheduleSection: {
        paddingHorizontal: spacing.lg,
        paddingBottom: 120,
    },
    scheduleSectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    sectionTitle: {
        fontSize: fontSize.md,
        fontWeight: '700',
        color: colors.darkText,
    },
    countBadge: {
        backgroundColor: colors.gray100,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.full,
    },
    countText: {
        fontSize: fontSize.xs,
        fontWeight: '500',
        color: colors.medText,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: spacing.xxl,
        paddingHorizontal: spacing.xxl,
    },
    emptyText: {
        fontSize: fontSize.sm,
        fontWeight: '500',
        color: colors.medText,
        marginTop: spacing.md,
    },
    emptyButton: {
        marginTop: spacing.md,
    },
    emptyButtonText: {
        fontSize: fontSize.sm,
        fontWeight: '700',
        color: colors.primary,
    },
    scheduleList: {
        gap: spacing.md,
    },
    fab: {
        position: 'absolute',
        bottom: 40,
        right: spacing.lg,
        width: 64,
        height: 64,
        borderRadius: 24,
        backgroundColor: colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 8,
    },
});

export default DashboardScreen;
