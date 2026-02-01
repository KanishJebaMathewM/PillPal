import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StyleSheet, View, StatusBar, ScrollView, Dimensions, ActivityIndicator, Text, Alert } from 'react-native';
import HomeScreen from './src/screens/HomeScreen';
import AddMedicationScreen from './src/screens/AddMedicationScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ExportScreen from './src/screens/ExportScreen';
import HelpScreen from './src/screens/HelpScreen';
import AboutScreen from './src/screens/AboutScreen';
import AddProfileScreen from './src/screens/AddProfileScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import MedicationDetailsScreen from './src/screens/MedicationDetailsScreen';
import LoginScreen from './src/screens/LoginScreen';
import BottomNav from './src/components/BottomNav';
import { supabase } from './src/lib/supabase';
import {
  familyProfileService,
  medicationService,
  medicationLogService,
  authService,
  profileService
} from './src/lib/services';
import { notificationService } from './src/lib/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const { width } = Dimensions.get('window');

export default function App() {
  // Auth state
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Navigation state
  const [activeTab, setActiveTab] = useState('home');
  const [stackScreen, setStackScreen] = useState(null);
  const [selectedMedicationId, setSelectedMedicationId] = useState(null);
  const scrollViewRef = useRef(null);

  // Data state (from Supabase)
  const [medications, setMedications] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [todayLogs, setTodayLogs] = useState([]);
  const [userProfile, setUserProfile] = useState(null);

  // Derived state: Active profile ID (find the one with isActive=true, or null if none)
  const activeProfileId = profiles.find(p => p.isActive)?.id || null;
  const activeProfileName = profiles.find(p => p.isActive)?.name || 'Self';

  const tabs = ['home', 'addMedication', 'reports', 'profile'];

  // Check auth session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        loadData();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load data when session changes
  useEffect(() => {
    if (session) {
      loadData();
    }
  }, [session]);

  useEffect(() => {
    notificationService.registerForPushNotificationsAsync();
  }, []);

  // Sync pending offline data
  const syncPendingData = async () => {
    try {
      // 1. Sync Meds
      const pendingMeds = await AsyncStorage.getItem('pending_meds');
      if (pendingMeds) {
        const meds = JSON.parse(pendingMeds);
        if (meds.length > 0) {
          console.log('Syncing offline meds...', meds.length);
          for (const med of meds) {
            await medicationService.addMedication(med); // Uses preserved ID
          }
          await AsyncStorage.removeItem('pending_meds');
        }
      }

      // 2. Sync Logs (Actions)
      const pendingLogs = await AsyncStorage.getItem('pending_logs');
      if (pendingLogs) {
        const logs = JSON.parse(pendingLogs);
        if (logs.length > 0) {
          console.log('Syncing offline logs...', logs.length);
          for (const log of logs) {
            await medicationLogService.markAsTaken(log.medicationId, log.scheduledTime, log.status);
          }
          await AsyncStorage.removeItem('pending_logs');
        }
      }
      console.log('Sync complete');
    } catch (error) {
      console.error('Error syncing data:', error);
    }
  };

  // Load all data from Supabase
  const loadData = useCallback(async () => {
    try {
      // Sync offline data if any
      await syncPendingData();

      // Network First
      const [profilesData, medsData, logsData, userProfileData] = await Promise.all([
        familyProfileService.getProfiles(),
        medicationService.getMedications(),
        medicationLogService.getTodayLogs(),
        profileService.getProfile(),
      ]);

      // Cache the fresh data
      await AsyncStorage.multiSet([
        ['cached_profiles', JSON.stringify(profilesData)],
        ['cached_meds', JSON.stringify(medsData)],
        ['cached_logs', JSON.stringify(logsData)],
        ['cached_userProfile', JSON.stringify(userProfileData)],
      ]);

      // Set user profile
      setUserProfile(userProfileData);

      // Transform profiles (Filter out duplicate 'Self')
      const transformedProfiles = profilesData
        .filter(p => p.name.toLowerCase() !== 'self')
        .map(p => ({
          id: p.id,
          name: p.name,
          initial: p.name.charAt(0).toUpperCase(),
          medications: 0,
          isActive: p.is_active,
        }));
      setProfiles(transformedProfiles);

      // Transform medications
      const transformedMeds = medsData.map(med => {
        const log = logsData.find(l => l.medication_id === med.id);
        const firstSchedule = med.medication_schedules?.[0];
        return {
          id: med.id,
          name: med.name,
          dosage: med.dosage,
          form: med.form,
          time: firstSchedule?.time || '08:00',
          taken: log?.status === 'taken',
          profile: med.family_profiles?.name || 'Self',
          notes: med.notes,
        };
      });
      setMedications(transformedMeds);

    } catch (error) {
      console.log('Online fetch failed, trying cache...', error);

      // Offline Fallback
      try {
        const cached = await AsyncStorage.multiGet([
          'cached_profiles',
          'cached_meds',
          'cached_logs',
          'cached_userProfile'
        ]);

        const profilesData = cached[0][1] ? JSON.parse(cached[0][1]) : [];
        const medsData = cached[1][1] ? JSON.parse(cached[1][1]) : [];
        const logsData = cached[2][1] ? JSON.parse(cached[2][1]) : [];
        const userProfileData = cached[3][1] ? JSON.parse(cached[3][1]) : null;

        if (userProfileData) setUserProfile(userProfileData);

        const transformedProfiles = profilesData
          .filter(p => p.name.toLowerCase() !== 'self')
          .map(p => ({
            id: p.id,
            name: p.name,
            initial: p.name.charAt(0).toUpperCase(),
            medications: 0,
            isActive: p.is_active,
          }));
        setProfiles(transformedProfiles);

        // Load pending data for merging (in case sync failed or partial)
        const [pendingMedsJSON, pendingLogsJSON] = await Promise.all([
          AsyncStorage.getItem('pending_meds'),
          AsyncStorage.getItem('pending_logs')
        ]);
        const pendingMeds = pendingMedsJSON ? JSON.parse(pendingMedsJSON) : [];
        const pendingLogs = pendingLogsJSON ? JSON.parse(pendingLogsJSON) : [];

        // Transform medications
        let transformedMeds = medsData.map(med => {
          const log = logsData.find(l => l.medication_id === med.id);
          const firstSchedule = med.medication_schedules?.[0];
          return {
            id: med.id,
            name: med.name,
            dosage: med.dosage,
            form: med.form,
            time: firstSchedule?.time || '08:00',
            taken: log?.status === 'taken',
            profile: med.family_profiles?.name || 'Self',
            notes: med.notes,
          };
        });

        // Merge pending meds
        if (pendingMeds.length > 0) {
          const pendingUI = pendingMeds.map(p => {
            const profileName = profilesData.find(pr => pr.id === p.family_profile_id)?.name || 'Self';
            return {
              id: p.id,
              name: p.name,
              dosage: p.dosage,
              form: p.form,
              time: p.times?.[0] || '08:00',
              taken: false,
              profile: profileName,
              notes: p.notes
            };
          });
          transformedMeds = [...transformedMeds, ...pendingUI];
        }

        // Apply pending logs logic
        transformedMeds = transformedMeds.map(med => {
          if (med.taken) return med;
          const isPendingTaken = pendingLogs.some(l => l.medicationId === med.id && l.status === 'taken');
          return isPendingTaken ? { ...med, taken: true } : med;
        });

        setMedications(transformedMeds);

      } catch (cacheError) {
        console.error('Cache load failed:', cacheError);
      }
    }
  }, []);

  // Navigation handlers
  const onNavigate = (tabId) => {
    setActiveTab(tabId);
    const index = tabs.indexOf(tabId);
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: width * index, animated: true });
    }
  };

  const onNavigateStack = (screenName, params = {}) => {
    if (params.medicationId) {
      setSelectedMedicationId(params.medicationId);
    }
    setStackScreen(screenName);
  };

  const closeStack = () => {
    setStackScreen(null);
    setSelectedMedicationId(null);
  };



  // Medication handlers (with Supabase integration)
  const handleTaken = async (id) => {
    // 1. Optimistic Update (Immediate UI Change)
    setMedications(medications.map(med =>
      med.id === id ? { ...med, taken: true } : med
    ));

    try {
      const med = medications.find(m => m.id === id);
      // 2. Try Online Save
      await medicationLogService.markAsTaken(id, med.time);
      // Refresh real data to confirm
      // loadData(); // Skip full reload to keep UI snappy, or maybe just update logs
    } catch (error) {
      console.log('Offline: Queuing action', error);
      // 3. Offline Queue
      const med = medications.find(m => m.id === id);
      const pendingAction = {
        medicationId: id,
        scheduledTime: med.time,
        status: 'taken',
        date: new Date().toISOString().split('T')[0]
      };

      const existing = await AsyncStorage.getItem('pending_logs');
      const queue = existing ? JSON.parse(existing) : [];
      queue.push(pendingAction);
      await AsyncStorage.setItem('pending_logs', JSON.stringify(queue));
    }
  };

  const handleSkip = async (id) => {
    try {
      const med = medications.find(m => m.id === id);
      if (med) {
        await medicationLogService.markAsSkipped(id, med.time);
        setMedications(
          medications.map((m) =>
            m.id === id ? { ...m, taken: false } : m
          )
        );
      }
    } catch (error) {
      console.error('Error marking as skipped:', error);
    }
  };

  const handleStop = async (id) => {
    try {
      await medicationService.stopMedication(id);
      await notificationService.cancelMedicationReminders(id);
      setMedications(medications.filter(med => med.id !== id));
    } catch (error) {
      console.error('Error stopping medication:', error);
    }
  };

  const handleAddMedication = async (newMedication) => {
    const tempId = Crypto.randomUUID();
    const profile = profiles.find(p => p.name === newMedication.profile);

    // Construct payload
    const payload = {
      id: tempId,
      name: newMedication.name,
      dosage: newMedication.dosage,
      form: newMedication.form,
      notes: newMedication.notes,
      start_date: newMedication.startDate,
      end_date: newMedication.endDate || null,
      times: newMedication.allTimes || [newMedication.time],
      family_profile_id: profile?.id || null,
    };

    // Optimistic UI Update
    const localMed = {
      id: tempId,
      name: payload.name,
      dosage: payload.dosage,
      form: payload.form,
      time: newMedication.time, // Display time
      taken: false,
      profile: newMedication.profile,
      notes: payload.notes,
      // Helper props for logic if needed
      medication_schedules: [{ time: newMedication.time }],
      family_profiles: { name: newMedication.profile }
    };
    setMedications(prev => [...prev, localMed]);

    try {
      // Online Save (Pass UUID)
      await medicationService.addMedication(payload);

      // Schedule notifications (Works offline too if local permissions ok)
      await notificationService.scheduleMedicationReminder({
        id: tempId,
        name: payload.name,
        dosage: payload.dosage,
        notes: payload.notes,
        times: payload.times
      });

    } catch (error) {
      console.log('Offline: Queuing medication add', error);
      // Queue Add
      const existing = await AsyncStorage.getItem('pending_meds');
      const queue = existing ? JSON.parse(existing) : [];
      queue.push(payload);
      await AsyncStorage.setItem('pending_meds', JSON.stringify(queue));

      // Schedule notifications anyway!
      // Local notifications don't strictly need API unless token syncing? 
      // Expo-notifications usage here is LOCAL scheduling.
      // So it SHOULD work offline.
      try {
        await notificationService.scheduleMedicationReminder({
          id: tempId,
          name: payload.name,
          dosage: payload.dosage,
          notes: payload.notes,
          times: payload.times
        });
      } catch (e) { console.log('Notification schedule failed', e); }
    }
  };


  // Profile handlers (with Supabase integration)
  const handleAddProfile = async (newProfile) => {
    try {
      const profileData = await familyProfileService.addProfile(newProfile);
      const transformedProfile = {
        id: profileData.id,
        name: profileData.name,
        initial: profileData.name.charAt(0).toUpperCase(),
        medications: 0,
        isActive: profileData.is_active,
      };
      setProfiles([...profiles, transformedProfile]);
    } catch (error) {
      console.error('Error adding profile:', error);
    }
  };

  const handleSelectProfile = async (profileId) => {
    try {
      await familyProfileService.setActiveProfile(profileId);
      setProfiles(
        profiles.map((profile) => ({
          ...profile,
          isActive: profile.id === profileId,
        }))
      );
    } catch (error) {
      console.error('Error selecting profile:', error);
    }
  };

  const handleDeleteProfile = async (profileId) => {
    try {
      await familyProfileService.deleteProfile(profileId);
      setProfiles(profiles.filter(p => p.id !== profileId));
      // If we deleted the active profile, switch to Self
      if (activeProfileId === profileId) {
        handleSelectProfile(null);
      }
    } catch (error) {
      console.error('Error deleting profile:', error);
      Alert.alert('Error', 'Failed to delete profile');
    }
  };

  // Filter medications for the active profile
  const filteredMedications = medications.filter(med => {
    if (activeProfileId) {
      // If a family profile is active, show meds for that profile
      return med.profile === activeProfileName;
    } else {
      // If "Self" (no active family profile), show meds for Self
      return med.profile === 'Self';
    }
  });

  const handleScroll = (event) => {
    const scrollX = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollX / width);
    const newTab = tabs[index];
    if (newTab && newTab !== activeTab) {
      setActiveTab(newTab);
    }
  };

  const selectedMedication = medications.find(m => m.id === selectedMedicationId);

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // Not logged in - show login screen
  if (!session) {
    return <LoginScreen onLogin={() => loadData()} />;
  }

  // Main app
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        scrollEnabled={!stackScreen}
      >
        <View style={styles.screenContainer}>
          <HomeScreen
            onNavigate={onNavigateStack}
            medications={filteredMedications}
            onTaken={handleTaken}
            onSkip={handleSkip}
          />
        </View>
        <View style={styles.screenContainer}>
          <AddMedicationScreen onAddMedication={handleAddMedication} profiles={profiles} />
        </View>
        <View style={styles.screenContainer}>
          <ReportsScreen isVisible={activeTab === 'reports'} activeProfileId={activeProfileId} />
        </View>
        <View style={styles.screenContainer}>
          <ProfileScreen
            onNavigate={onNavigateStack}
            profiles={profiles}
            onSelectProfile={handleSelectProfile}
            userProfile={userProfile}
            onDeleteProfile={handleDeleteProfile}
          />
        </View>
      </ScrollView>

      {/* Bottom Nav */}
      {!stackScreen && <BottomNav activeTab={activeTab} onNavigate={onNavigate} />}

      {/* Stack Screen Overlay */}
      {stackScreen && (
        <View style={styles.stackContainer}>
          {stackScreen === 'schedule' && <ScheduleScreen onBack={closeStack} medications={medications} />}
          {stackScreen === 'history' && <HistoryScreen onBack={closeStack} />}
          {stackScreen === 'export' && <ExportScreen onBack={closeStack} />}
          {stackScreen === 'help' && <HelpScreen onBack={closeStack} />}
          {stackScreen === 'about' && <AboutScreen onBack={closeStack} />}
          {stackScreen === 'addProfile' && <AddProfileScreen onBack={closeStack} onAddProfile={handleAddProfile} />}
          {stackScreen === 'editProfile' && <EditProfileScreen onBack={closeStack} userProfile={userProfile} onProfileUpdate={loadData} />}
          {stackScreen === 'medicationDetails' && (
            <MedicationDetailsScreen
              medication={selectedMedication}
              onBack={closeStack}
              onStop={handleStop}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingTop: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6C757D',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  screenContainer: {
    width: width,
    flex: 1,
    paddingBottom: 80,
  },
  stackContainer: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F8F9FA',
    zIndex: 10,
  },
});
