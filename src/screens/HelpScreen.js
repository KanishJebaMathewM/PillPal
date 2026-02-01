import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

export default function HelpScreen({ onBack }) {
    const faqs = [
        { q: 'How do I add a medicine?', a: 'Go to the Add Med tab and fill in the details.' },
        { q: 'Can I track for my parents?', a: 'Yes, add a profile in the Profile tab.' },
        { q: 'Does it work offline?', a: 'Yes, all data is stored locally on your device.' },
    ];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Help & Support</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content}>
                <Text style={styles.sectionTitle}>FAQ</Text>
                {faqs.map((item, index) => (
                    <View key={index} style={styles.faqItem}>
                        <Text style={styles.question}>{item.q}</Text>
                        <Text style={styles.answer}>{item.a}</Text>
                    </View>
                ))}

                <Text style={styles.sectionTitle}>Contact Us</Text>
                <TouchableOpacity style={styles.contactButton}>
                    <Text style={styles.contactText}>support@pillpal.com</Text>
                </TouchableOpacity>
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
    sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 16, marginTop: 16 },
    faqItem: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12, marginBottom: 12 },
    question: { fontSize: 16, fontWeight: '500', color: '#1A1A2E', marginBottom: 6 },
    answer: { color: '#6C757D', lineHeight: 20 },
    contactButton: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    contactText: { color: '#E91E8C', fontWeight: '600' },
});
