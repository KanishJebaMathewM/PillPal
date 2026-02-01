import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert,
} from 'react-native';
import BottomNav from '../components/BottomNav';
import { authService } from '../lib/services';

export default function ProfileScreen({
    onNavigate,
    profiles = [],
    onSelectProfile,
    userProfile,
    onDeleteProfile
}) {
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(true);

    // Use profiles from props

    const handleLogout = async () => {
        Alert.alert(
            'Log Out',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Log Out',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await authService.signOut();
                        } catch (error) {
                            console.error('Logout error:', error);
                        }
                    },
                },
            ]
        );
    };

    const handleLongPress = (profile) => {
        if (!onDeleteProfile) return;

        Alert.alert(
            'Delete Profile',
            `Are you sure you want to delete ${profile.name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => onDeleteProfile(profile.id),
                },
            ]
        );
    };

    const menuItems = [
        { id: 'history', label: 'Medication History' },
        { id: 'export', label: 'Export Data' },
        { id: 'help', label: 'Help & Support' },
        { id: 'about', label: 'About PillPal' },
    ];

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Header */}
                <Text style={styles.title}>Profile</Text>
                <Text style={styles.subtitle}>Manage your account & preferences</Text>

                {/* User Card */}
                <View style={styles.userCard}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>
                            {userProfile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                        </Text>
                    </View>
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>
                            {userProfile?.full_name || 'User'}
                        </Text>
                        <Text style={styles.userEmail}>
                            {userProfile?.email || 'No email'}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => onNavigate('editProfile')}
                    >
                        <Text style={styles.editButtonText}>Edit</Text>
                    </TouchableOpacity>
                </View>

                {/* Family Profiles */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Family Profiles</Text>
                        <TouchableOpacity onPress={() => onNavigate('addProfile')}>
                            <Text style={styles.addText}>+ Add</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.profilesGrid}>
                        {/* Self/Main User Card */}
                        <TouchableOpacity
                            style={[
                                styles.profileCard,
                                !profiles.some(p => p.isActive) && styles.profileCardActive,
                            ]}
                            onPress={() => onSelectProfile && onSelectProfile(null)}
                        >
                            <View style={[
                                styles.profileAvatar,
                                !profiles.some(p => p.isActive) ? styles.avatarActive : styles.avatarInactive
                            ]}>
                                <Text style={[
                                    styles.profileInitial,
                                    !profiles.some(p => p.isActive) ? styles.initialActive : styles.initialInactive
                                ]}>
                                    {userProfile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                                </Text>
                            </View>
                            <Text style={styles.profileName}>Self</Text>
                            <Text style={styles.profileMeds}>
                                Main Profile
                            </Text>
                        </TouchableOpacity>

                        {profiles.map((profile) => (
                            <TouchableOpacity
                                key={profile.id}
                                style={[
                                    styles.profileCard,
                                    profile.isActive && styles.profileCardActive,
                                ]}
                                onPress={() => onSelectProfile && onSelectProfile(profile.id)}
                                onLongPress={() => handleLongPress(profile)}
                            >
                                <View style={[
                                    styles.profileAvatar,
                                    profile.isActive ? styles.avatarActive : styles.avatarInactive
                                ]}>
                                    <Text style={[
                                        styles.profileInitial,
                                        profile.isActive ? styles.initialActive : styles.initialInactive
                                    ]}>{profile.initial}</Text>
                                </View>
                                <Text style={styles.profileName}>{profile.name}</Text>
                                <Text style={styles.profileMeds}>
                                    {profile.medications} meds
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Settings */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Settings</Text>
                    <View style={styles.settingsCard}>
                        <View style={styles.settingRow}>
                            <View style={styles.settingLeft}>
                                <Text style={styles.settingLabel}>Notifications</Text>
                            </View>
                            <Switch
                                value={notificationsEnabled}
                                onValueChange={setNotificationsEnabled}
                                trackColor={{ false: '#E9ECEF', true: '#FCE4F3' }}
                                thumbColor={notificationsEnabled ? '#E91E8C' : '#ADB5BD'}
                            />
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.settingRow}>
                            <View style={styles.settingLeft}>
                                <Text style={styles.settingLabel}>Sound</Text>
                            </View>
                            <Switch
                                value={soundEnabled}
                                onValueChange={setSoundEnabled}
                                trackColor={{ false: '#E9ECEF', true: '#FCE4F3' }}
                                thumbColor={soundEnabled ? '#E91E8C' : '#ADB5BD'}
                            />
                        </View>
                    </View>
                </View>

                {/* Menu Items */}
                <View style={styles.section}>
                    <View style={styles.menuCard}>
                        {menuItems.map((item, index) => (
                            <React.Fragment key={item.id}>
                                <TouchableOpacity
                                    style={styles.menuRow}
                                    onPress={() => onNavigate(item.id)}
                                >
                                    <View style={styles.menuLeft}>
                                        <Text style={styles.menuLabel}>{item.label}</Text>
                                    </View>
                                    <Text style={styles.menuArrow}>›</Text>
                                </TouchableOpacity>
                                {index < menuItems.length - 1 && <View style={styles.divider} />}
                            </React.Fragment>
                        ))}
                    </View>
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutButtonText}>Log Out</Text>
                </TouchableOpacity>

                <Text style={styles.version}>PillPal v1.0.0</Text>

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
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1A1A2E',
        marginTop: 8,
    },
    subtitle: {
        fontSize: 15,
        color: '#6C757D',
        marginTop: 6,
        marginBottom: 24,
    },
    userCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#E91E8C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 24,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    userInfo: {
        flex: 1,
        marginLeft: 16,
    },
    userName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1A1A2E',
    },
    userEmail: {
        fontSize: 14,
        color: '#6C757D',
        marginTop: 2,
    },
    editButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#FCE4F3',
        borderRadius: 8,
    },
    editButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#E91E8C',
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1A1A2E',
        marginBottom: 12,
    },
    addText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#E91E8C',
    },
    profilesGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    profileCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    profileCardActive: {
        borderColor: '#E91E8C',
        backgroundColor: '#FCE4F3',
    },
    profileAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    avatarActive: {
        backgroundColor: '#E91E8C',
    },
    avatarInactive: {
        backgroundColor: '#F1F3F4',
    },
    profileInitial: {
        fontSize: 20,
        fontWeight: '600',
    },
    initialActive: {
        color: '#FFFFFF',
    },
    initialInactive: {
        color: '#ADB5BD',
    },
    profileName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1A1A2E',
    },
    profileMeds: {
        fontSize: 12,
        color: '#6C757D',
        marginTop: 2,
    },
    settingsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 4,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    settingLabel: {
        fontSize: 16,
        color: '#1A1A2E',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F3F4',
        marginHorizontal: 16,
    },
    menuCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 4,
    },
    menuRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuLabel: {
        fontSize: 16,
        color: '#1A1A2E',
    },
    menuArrow: {
        fontSize: 24,
        color: '#ADB5BD',
    },
    logoutButton: {
        backgroundColor: '#FCE4F3',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 16,
    },
    logoutButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#E91E8C',
    },
    version: {
        fontSize: 12,
        color: '#ADB5BD',
        textAlign: 'center',
        marginBottom: 16,
    },
    bottomPadding: {
        height: 100,
    },
});
