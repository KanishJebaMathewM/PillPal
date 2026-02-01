import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function MedicationCard({ medication, onTaken, onSkip, onPress }) {
    return (
        <TouchableOpacity
            style={[styles.card, medication.taken && styles.cardTaken]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            <View style={styles.timeIndicator}>
                <View style={[styles.timeDot, medication.taken && styles.timeDotTaken]} />
                <Text style={styles.time}>{medication.time}</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.medicationInfo}>
                    <Text style={[styles.name, medication.taken && styles.nameTaken]}>
                        {medication.name}
                    </Text>
                    <Text style={styles.details}>
                        {medication.dosage} • {medication.form}
                    </Text>
                </View>

                {!medication.taken ? (
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={onTaken}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.primaryButtonText}>Take</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={onSkip}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.secondaryButtonText}>Skip</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.takenBadge}>
                        <Text style={styles.takenText}>✓ Taken</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
        elevation: 1,
        borderWidth: 1,
        borderColor: '#F1F3F4',
    },
    cardTaken: {
        backgroundColor: '#FAFAFA',
        borderColor: '#E9ECEF',
    },
    timeIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    timeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#E91E8C',
        marginRight: 8,
    },
    timeDotTaken: {
        backgroundColor: '#ADB5BD',
    },
    time: {
        fontSize: 12,
        color: '#6C757D',
        fontWeight: '500',
    },
    content: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    medicationInfo: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1A1A2E',
        marginBottom: 4,
    },
    nameTaken: {
        color: '#ADB5BD',
        textDecorationLine: 'line-through',
    },
    details: {
        fontSize: 14,
        color: '#6C757D',
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    primaryButton: {
        backgroundColor: '#E91E8C',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: '#F8F9FA',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    secondaryButtonText: {
        color: '#6C757D',
        fontSize: 14,
        fontWeight: '500',
    },
    takenBadge: {
        backgroundColor: '#D4EDDA',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
    },
    takenText: {
        color: '#155724',
        fontSize: 13,
        fontWeight: '600',
    },
});
