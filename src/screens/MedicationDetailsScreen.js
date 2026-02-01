import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    ScrollView,
    Alert,
} from 'react-native';

export default function MedicationDetailsScreen({ medication, onBack, onStop }) {
    if (!medication) return null;

    const handleStopPress = () => {
        Alert.alert(
            "Stop Medication",
            `Are you sure you want to stop taking ${medication.name}? It will be removed from your schedule.`,
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Stop",
                    style: "destructive",
                    onPress: () => {
                        onStop(medication.id);
                        onBack();
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Medication Details</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* Main Info */}
                <View style={styles.infoCard}>
                    <View style={styles.titleRow}>
                        <View style={styles.iconPlaceholder}>
                            <Text style={styles.iconText}>{medication.name[0]}</Text>
                        </View>
                        <View style={styles.titleTextContainer}>
                            <Text style={styles.medName}>{medication.name}</Text>
                            <Text style={styles.medDosage}>{medication.dosage}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Form</Text>
                        <Text style={styles.detailValue}>{medication.form}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Schedule</Text>
                        <Text style={styles.detailValue}>{medication.time}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Status</Text>
                        <View style={[styles.statusBadge, medication.taken ? styles.statusTaken : styles.statusPending]}>
                            <Text style={[styles.statusText, medication.taken ? styles.textTaken : styles.textPending]}>
                                {medication.taken ? 'Taken Today' : 'Pending'}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Instructions Placeholder */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Instructions</Text>
                    <Text style={styles.sectionText}>
                        {medication.notes || 'No instructions provided.'}
                    </Text>
                </View>

            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.stopButton}
                    onPress={handleStopPress}
                >
                    <Text style={styles.stopButtonText}>Stop Medication</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F4',
    },
    backButton: {
        padding: 8,
    },
    backButtonText: {
        fontSize: 24,
        color: '#1A1A2E',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1A1A2E',
    },
    placeholder: {
        width: 40,
    },
    content: {
        padding: 24,
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    iconPlaceholder: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#FCE4F3',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    iconText: {
        fontSize: 24,
        fontWeight: '700',
        color: '#E91E8C',
    },
    titleTextContainer: {
        flex: 1,
    },
    medName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 4,
    },
    medDosage: {
        fontSize: 16,
        color: '#6C757D',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F3F4',
        marginBottom: 20,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    detailLabel: {
        fontSize: 15,
        color: '#6C757D',
    },
    detailValue: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1A1A2E',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusTaken: {
        backgroundColor: '#D4EDDA',
    },
    statusPending: {
        backgroundColor: '#FFF3CD',
    },
    statusText: {
        fontSize: 13,
        fontWeight: '600',
    },
    textTaken: {
        color: '#155724',
    },
    textPending: {
        color: '#856404',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1A1A2E',
        marginBottom: 8,
    },
    sectionText: {
        fontSize: 15,
        color: '#495057',
        lineHeight: 22,
    },
    footer: {
        padding: 24,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#F1F3F4',
    },
    stopButton: {
        backgroundColor: '#FFF0F3',
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FFCDD2',
    },
    stopButtonText: {
        color: '#D32F2F',
        fontSize: 16,
        fontWeight: '600',
    },
});
