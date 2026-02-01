import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { medicationLogService } from '../lib/services';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HistoryScreen({ onBack }) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        const cacheKey = 'cached_history';
        try {
            const logs = await medicationLogService.getHistory(30);

            // Cache history
            await AsyncStorage.setItem(cacheKey, JSON.stringify(logs));

            processLogs(logs);
        } catch (error) {
            console.log('History offline, loading cache...');
            try {
                const cached = await AsyncStorage.getItem(cacheKey);
                if (cached) {
                    processLogs(JSON.parse(cached));
                }
            } catch (e) {
                console.error('Cache load failed', e);
            }
        } finally {
            setLoading(false);
        }
    };

    const processLogs = (logs) => {
        // Group logs by date
        const groupedHistory = {};
        logs.forEach(log => {
            const date = log.scheduled_date;
            if (!groupedHistory[date]) {
                groupedHistory[date] = { date, logs: [], taken: 0, missed: 0, skipped: 0 };
            }
            groupedHistory[date].logs.push(log);
            if (log.status === 'taken') groupedHistory[date].taken++;
            else if (log.status === 'skipped') groupedHistory[date].skipped++;
            else if (log.status === 'missed') groupedHistory[date].missed++;
        });

        // Convert to array and format
        const historyArray = Object.values(groupedHistory).map(day => {
            const total = day.taken + day.missed + day.skipped;
            let status = 'No data';
            let color = '#ADB5BD';

            if (total > 0) {
                if (day.missed === 0 && day.skipped === 0) {
                    status = 'Perfect';
                    color = '#E91E8C';
                } else if (day.missed > 0) {
                    status = `Missed ${day.missed}`;
                    color = '#EF4444';
                } else if (day.skipped > 0) {
                    status = `Skipped ${day.skipped}`;
                    color = '#F59E0B';
                }
            }

            return {
                date: formatDate(day.date),
                status,
                color,
            };
        });

        setHistory(historyArray);
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onBack} style={styles.backButton}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Medication History</Text>
                    <View style={styles.placeholder} />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#E91E8C" />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Medication History</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content}>
                {history.length > 0 ? (
                    history.map((item, index) => (
                        <View key={index} style={styles.item}>
                            <Text style={styles.date}>{item.date}</Text>
                            <View style={[styles.statusBadge, { backgroundColor: `${item.color}20` }]}>
                                <Text style={[styles.status, { color: item.color }]}>
                                    {item.status}
                                </Text>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No history yet</Text>
                        <Text style={styles.emptySubtext}>
                            Start taking your medications and your history will appear here.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 24,
        paddingBottom: 16,
        backgroundColor: '#FFFFFF',
    },
    backButton: {
        paddingVertical: 4,
    },
    backText: {
        color: '#E91E8C',
        fontSize: 16,
        fontWeight: '500'
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1A1A2E'
    },
    placeholder: {
        width: 50
    },
    content: {
        padding: 24
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
    },
    date: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1A1A2E'
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    status: {
        fontWeight: '600',
        fontSize: 14,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1A1A2E',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#6C757D',
        textAlign: 'center',
        lineHeight: 20,
    },
});
