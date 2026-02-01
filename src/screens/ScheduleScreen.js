import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export default function ScheduleScreen({ onBack, medications = [] }) {
    // Create schedule from medications
    const schedule = medications.map(med => ({
        time: med.time,
        med: med.name,
        dose: med.dosage,
        taken: med.taken,
    }));

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Full Schedule</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content}>
                {schedule.length > 0 ? (
                    schedule.map((item, index) => (
                        <View key={index} style={styles.item}>
                            <View style={styles.timeContainer}>
                                <Text style={styles.time}>{item.time}</Text>
                            </View>
                            <View style={[styles.card, item.taken && styles.cardTaken]}>
                                <Text style={styles.medName}>{item.med}</Text>
                                <Text style={styles.medDose}>{item.dose}</Text>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No medications scheduled</Text>
                        <Text style={styles.emptySubtext}>Add medications to see your schedule here.</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 24,
        paddingBottom: 16,
        backgroundColor: '#FFFFFF',
    },
    backText: { color: '#E91E8C', fontSize: 16, fontWeight: '500' },
    title: { fontSize: 18, fontWeight: '600', color: '#1A1A2E' },
    placeholder: { width: 50 },
    content: { padding: 24 },
    item: { flexDirection: 'row', marginBottom: 16 },
    timeContainer: { width: 80, paddingTop: 12 },
    time: { color: '#6C757D', fontWeight: '500' },
    card: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#ADB5BD',
    },
    cardTaken: { borderLeftColor: '#E91E8C', backgroundColor: '#FCE4F3' },
    medName: { fontSize: 16, fontWeight: '600', color: '#1A1A2E' },
    medDose: { color: '#6C757D', marginTop: 4 },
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
    },
});
