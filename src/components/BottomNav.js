import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function BottomNav({ activeTab, onNavigate }) {
    const tabs = [
        { id: 'home', label: 'Home', icon: '⌂' },
        { id: 'addMedication', label: 'Add Med', icon: '+' },
        { id: 'reports', label: 'Reports', icon: '◲' },
        { id: 'profile', label: 'Profile', icon: '○' },
    ];

    return (
        <View style={styles.container}>
            {tabs.map((tab) => (
                <TouchableOpacity
                    key={tab.id}
                    style={styles.tab}
                    activeOpacity={0.7}
                    onPress={() => onNavigate && onNavigate(tab.id)}
                >
                    <View style={[
                        styles.iconContainer,
                        activeTab === tab.id && styles.activeIconContainer,
                    ]}>
                        <Text style={[
                            styles.icon,
                            activeTab === tab.id && styles.activeIcon,
                        ]}>
                            {tab.icon}
                        </Text>
                    </View>
                    <Text style={[
                        styles.label,
                        activeTab === tab.id && styles.activeLabel,
                    ]}>
                        {tab.label}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        paddingVertical: 8,
        paddingBottom: 20,
        borderTopWidth: 1,
        borderTopColor: '#F1F3F4',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 8,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 2,
    },
    activeIconContainer: {
        backgroundColor: '#FCE4F3',
    },
    icon: {
        fontSize: 24,
        color: '#ADB5BD',
        fontWeight: '300',
    },
    activeIcon: {
        color: '#E91E8C',
    },
    label: {
        fontSize: 11,
        color: '#ADB5BD',
        fontWeight: '500',
    },
    activeLabel: {
        color: '#E91E8C',
        fontWeight: '600',
    },
});
