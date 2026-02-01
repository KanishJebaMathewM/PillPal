import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function ExportScreen({ onBack }) {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Export Data</Text>
                <View style={styles.placeholder} />
            </View>

            <View style={styles.content}>
                <Text style={styles.description}>
                    Download your medication history and adherence reports.
                </Text>

                <TouchableOpacity style={styles.button}>
                    <Text style={styles.buttonText}>Export as PDF</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.button, styles.csvButton]}>
                    <Text style={[styles.buttonText, styles.csvText]}>Export as CSV</Text>
                </TouchableOpacity>
            </View>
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
    content: { padding: 24, alignItems: 'center', justifyContent: 'center', flex: 1 },
    description: {
        textAlign: 'center',
        color: '#6C757D',
        marginBottom: 32,
        fontSize: 16,
    },
    button: {
        width: '100%',
        backgroundColor: '#E91E8C',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 16,
    },
    csvButton: { backgroundColor: '#FCE4F3' },
    buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
    csvText: { color: '#E91E8C' },
});
