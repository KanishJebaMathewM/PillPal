import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import BottomNav from '../components/BottomNav';
import { medicationLogService } from '../lib/services';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ReportsScreen({ onNavigate, isVisible, activeProfileId }) {
    const [selectedPeriod, setSelectedPeriod] = useState('week');
    const [stats, setStats] = useState({
        adherence: 0,
        taken: 0,
        missed: 0,
        streak: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, [selectedPeriod]);

    useEffect(() => {
        if (isVisible) {
            loadStats();
        }
    }, [isVisible, activeProfileId, selectedPeriod]);



    const loadStats = async () => {
        setLoading(true);
        const cacheKey = `cached_stats_${selectedPeriod}_${activeProfileId || 'self'}`;
        try {
            const days = selectedPeriod === 'week' ? 7 : selectedPeriod === 'month' ? 30 : 365;
            const statsData = await medicationLogService.getStats(days, activeProfileId);

            // Cache the result
            await AsyncStorage.setItem(cacheKey, JSON.stringify(statsData));

            setStats({
                adherence: statsData.adherence || 0,
                taken: statsData.taken || 0,
                missed: statsData.missed || 0,
                streak: statsData.streak || 0,
            });
        } catch (error) {
            console.log('Reports offline, loading cache...');
            try {
                const cached = await AsyncStorage.getItem(cacheKey);
                if (cached) {
                    const statsData = JSON.parse(cached);
                    setStats({
                        adherence: statsData.adherence || 0,
                        taken: statsData.taken || 0,
                        missed: statsData.missed || 0,
                        streak: statsData.streak || 0,
                    });
                }
            } catch (e) {
                console.error('Cache load failed', e);
            }
        } finally {
            setLoading(false);
        }
    };

    const periods = [
        { id: 'week', label: 'Week' },
        { id: 'month', label: 'Month' },
        { id: 'year', label: 'Year' },
    ];

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Header */}
                <Text style={styles.title}>Reports</Text>
                <Text style={styles.subtitle}>Track your medication adherence</Text>

                {/* Period Selector */}
                <View style={styles.periodContainer}>
                    {periods.map((period) => (
                        <TouchableOpacity
                            key={period.id}
                            style={[
                                styles.periodButton,
                                selectedPeriod === period.id && styles.periodButtonActive,
                            ]}
                            onPress={() => setSelectedPeriod(period.id)}
                        >
                            <Text
                                style={[
                                    styles.periodText,
                                    selectedPeriod === period.id && styles.periodTextActive,
                                ]}
                            >
                                {period.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#E91E8C" />
                    </View>
                ) : (
                    <>
                        {/* Adherence Card */}
                        <View style={styles.adherenceCard}>
                            <Text style={styles.adherenceLabel}>Adherence Rate</Text>
                            <Text style={styles.adherenceValue}>{stats.adherence}%</Text>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${stats.adherence}%` },
                                    ]}
                                />
                            </View>
                            <Text style={styles.adherenceHint}>
                                {stats.adherence >= 80
                                    ? 'Great job! Keep it up! 🎉'
                                    : stats.adherence >= 50
                                        ? 'Good progress, you can do better!'
                                        : 'Start tracking to improve your adherence'}
                            </Text>
                        </View>

                        {/* Stats Grid */}
                        <View style={styles.statsGrid}>
                            <View style={styles.statCard}>
                                <Text style={styles.statValue}>{stats.taken}</Text>
                                <Text style={styles.statLabel}>Taken</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={[styles.statValue, styles.missedValue]}>{stats.missed}</Text>
                                <Text style={styles.statLabel}>Missed</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statValue}>{stats.streak}</Text>
                                <Text style={styles.statLabel}>Day Streak</Text>
                            </View>
                        </View>

                        {/* Empty State */}
                        {stats.taken === 0 && stats.missed === 0 && (
                            <View style={styles.emptyState}>
                                <View style={styles.emptyIconContainer}>
                                    <Text style={styles.emptyIconText}>📋</Text>
                                </View>
                                <Text style={styles.emptyTitle}>No data yet</Text>
                                <Text style={styles.emptyText}>
                                    Start tracking your medications to see your adherence stats here.
                                </Text>
                            </View>
                        )}
                    </>
                )}

                <View style={styles.bottomPadding} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingTop: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1A1A2E',
        marginTop: 8,
    },
    subtitle: {
        fontSize: 15,
        color: '#6C757D',
        marginTop: 6,
        marginBottom: 24,
    },
    periodContainer: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 4,
        marginBottom: 24,
    },
    periodButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 10,
    },
    periodButtonActive: {
        backgroundColor: '#E91E8C',
    },
    periodText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6C757D',
    },
    periodTextActive: {
        color: '#FFFFFF',
    },
    loadingContainer: {
        paddingVertical: 60,
        alignItems: 'center',
    },
    adherenceCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 24,
        marginBottom: 16,
        alignItems: 'center',
    },
    adherenceLabel: {
        fontSize: 14,
        color: '#6C757D',
        marginBottom: 8,
    },
    adherenceValue: {
        fontSize: 48,
        fontWeight: '700',
        color: '#E91E8C',
        marginBottom: 16,
    },
    progressBar: {
        width: '100%',
        height: 8,
        backgroundColor: '#F1F3F4',
        borderRadius: 4,
        marginBottom: 12,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#E91E8C',
        borderRadius: 4,
    },
    adherenceHint: {
        fontSize: 14,
        color: '#6C757D',
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 4,
    },
    missedValue: {
        color: '#EF4444',
    },
    statLabel: {
        fontSize: 12,
        color: '#6C757D',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 40,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        marginBottom: 24,
    },
    emptyIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#FCE4F3',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    emptyIconText: {
        fontSize: 36,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1A1A2E',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: '#6C757D',
        textAlign: 'center',
        paddingHorizontal: 24,
    },
    bottomPadding: {
        height: 100,
    },
});
