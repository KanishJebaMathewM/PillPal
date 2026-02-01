import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Alert,
} from 'react-native';
import Header from '../components/Header';
import ProgressCard from '../components/ProgressCard';
import MedicationCard from '../components/MedicationCard';

export default function HomeScreen({ onNavigate, medications, onTaken, onSkip }) {

    // Safety check for medications
    const safeMedications = medications || [];

    const handleMedicationPress = (id) => {
        onNavigate('medicationDetails', { medicationId: id });
    };

    const takenCount = safeMedications.filter((med) => med.taken).length;
    const totalCount = safeMedications.length;
    const progress = totalCount > 0 ? (takenCount / totalCount) * 100 : 0;

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <Header />

                <Text style={styles.greeting}>Good Morning</Text>
                <Text style={styles.subtitle}>
                    {takenCount === totalCount
                        ? "You've completed all medications for today!"
                        : `You have ${totalCount - takenCount} medications remaining`}
                </Text>

                <ProgressCard
                    progress={progress}
                    takenCount={takenCount}
                    totalCount={totalCount}
                />

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Today's Schedule</Text>
                    <TouchableOpacity onPress={() => onNavigate('schedule')}>
                        <Text style={styles.viewAll}>View All</Text>
                    </TouchableOpacity>
                </View>

                {safeMedications.map((medication) => (
                    <MedicationCard
                        key={medication.id}
                        medication={medication}
                        onTaken={() => onTaken(medication.id)}
                        onSkip={() => onSkip(medication.id)}
                        onPress={() => handleMedicationPress(medication.id)}
                    />
                ))}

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
    greeting: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1A1A2E',
        marginTop: 24,
    },
    subtitle: {
        fontSize: 15,
        color: '#6C757D',
        marginTop: 6,
        marginBottom: 24,
        lineHeight: 22,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 32,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1A1A2E',
    },
    viewAll: {
        fontSize: 14,
        color: '#E91E8C',
        fontWeight: '500',
    },
    bottomPadding: {
        height: 100,
    },
});
