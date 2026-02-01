import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function AboutScreen({ onBack }) {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>About</Text>
                <View style={styles.placeholder} />
            </View>

            <View style={styles.content}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logoText}>💊</Text>
                </View>
                <Text style={styles.appName}>PillPal</Text>
                <Text style={styles.version}>Version 1.0.0</Text>

                <Text style={styles.description}>
                    PillPal helps you track your medications and stay healthy.
                    Designed with ❤️ for better health.
                </Text>

                <Text style={styles.copyright}>© 2026 HealthCare Inc.</Text>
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
    content: { padding: 32, alignItems: 'center' },
    logoContainer: {
        width: 80,
        height: 80,
        backgroundColor: '#FCE4F3',
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 40,
    },
    logoText: { fontSize: 40 },
    appName: { fontSize: 24, fontWeight: '700', color: '#E91E8C', marginBottom: 8 },
    version: { color: '#ADB5BD', marginBottom: 32 },
    description: { textAlign: 'center', color: '#6C757D', lineHeight: 24, marginBottom: 48 },
    copyright: { color: '#ADB5BD', fontSize: 12 },
});
