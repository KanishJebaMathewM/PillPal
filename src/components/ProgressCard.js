import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ProgressCard({ progress, takenCount, totalCount }) {
    return (
        <View style={styles.card}>
            <View style={styles.topRow}>
                <View>
                    <Text style={styles.label}>Today's Progress</Text>
                    <Text style={styles.stats}>
                        <Text style={styles.taken}>{takenCount}</Text>
                        <Text style={styles.separator}> / </Text>
                        <Text style={styles.total}>{totalCount}</Text>
                        <Text style={styles.unit}> doses</Text>
                    </Text>
                </View>
                <View style={styles.percentageContainer}>
                    <Text style={styles.percentage}>{Math.round(progress)}%</Text>
                </View>
            </View>

            <View style={styles.progressBarContainer}>
                <View style={[styles.progressBar, { width: `${progress}%` }]} />
            </View>

            <Text style={styles.message}>
                {progress === 100
                    ? "Great job! All done for today."
                    : progress >= 50
                        ? "You're doing great, keep going!"
                        : "Stay on track with your medications."}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    label: {
        fontSize: 13,
        color: '#6C757D',
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    stats: {
        fontSize: 24,
    },
    taken: {
        fontWeight: '700',
        color: '#E91E8C',
    },
    separator: {
        color: '#CED4DA',
        fontWeight: '400',
    },
    total: {
        fontWeight: '600',
        color: '#1A1A2E',
    },
    unit: {
        fontSize: 14,
        color: '#6C757D',
        fontWeight: '400',
    },
    percentageContainer: {
        backgroundColor: '#FCE4F3',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
    },
    percentage: {
        fontSize: 16,
        fontWeight: '700',
        color: '#E91E8C',
    },
    progressBarContainer: {
        height: 8,
        backgroundColor: '#F1F3F4',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 16,
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#E91E8C',
        borderRadius: 4,
    },
    message: {
        fontSize: 14,
        color: '#6C757D',
    },
});
