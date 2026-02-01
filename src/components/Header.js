import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function Header() {
    const today = new Date();
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    const dateString = today.toLocaleDateString('en-US', options);

    return (
        <View style={styles.header}>
            <View style={styles.brandContainer}>
                <View style={styles.logoIcon}>
                    <Text style={styles.logoText}>+</Text>
                </View>
                <Text style={styles.brandName}>PillPal</Text>
            </View>

            <TouchableOpacity style={styles.dateButton}>
                <Text style={styles.dateText}>{dateString}</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    brandContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoIcon: {
        width: 36,
        height: 36,
        backgroundColor: '#E91E8C',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    logoText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    brandName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    dateButton: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    dateText: {
        fontSize: 13,
        color: '#495057',
        fontWeight: '500',
    },
});
