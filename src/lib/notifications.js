import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';
import Constants from 'expo-constants';

// Configure notification handler
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

export const notificationService = {
    // Request permissions
    async registerForPushNotificationsAsync() {
        // Check for Expo Go on Android
        if (Platform.OS === 'android' && Constants.appOwnership === 'expo') {
            console.log('Notifications not supported in Expo Go on Android SDK 53+');
            Alert.alert(
                'Notifications Unavailable',
                'Android "Expo Go" app no longer supports background alarms. You need a Development Build/APK to test alarms. \n\n(Logic is working, just limited by the preview app)'
            );
            return false;
        }

        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('medications', {
                name: 'Medication Reminders',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            // alert('Failed to get push token for push notification!');
            return false;
        }
        return true;
    },

    // Schedule a medication reminder
    async scheduleMedicationReminder(medication) {
        // medication.times is an array of "HH:MM"
        // medication.id used to group notifications? 
        // We'll need to store notification IDs to cancel them later if needed.
        // For simplicity, we can use the medication ID + time as identifier if possible, 
        // or just fire-and-forget for MVP (but editing becomes hard).

        // Better strategy: Schedule for each time.
        // Returns an array of notification identifiers.

        const identifiers = [];

        for (const time of medication.times) {
            const [hours, minutes] = time.split(':').map(Number);

            const identifier = await Notifications.scheduleNotificationAsync({
                content: {
                    title: `Time to take your ${medication.name}`,
                    body: `Dosage: ${medication.dosage}. ${medication.notes || ''}`,
                    sound: true,
                    data: { medicationId: medication.id },
                    channelId: 'medications',
                },
                trigger: {
                    hour: hours,
                    minute: minutes,
                    repeats: true,
                },
            });
            identifiers.push(identifier);
        }

        return identifiers;
    },

    // Cancel all notifications for a specific medication?
    // This requires storing the notification IDs. 
    // Since we don't have a place to store them in the DB yet easily, 
    // a simpler approach for MVP is:
    // When deleting, we can't easily find them unless we cancel ALL and reschedule ALL.
    // OR we use a consistent naming convention if Expo supports it (it doesn't allow setting ID easily on recurring).

    // Alternative: We can fetch all scheduled notifications and check `data.medicationId`.
    async cancelMedicationReminders(medicationId) {
        const scheduled = await Notifications.getAllScheduledNotificationsAsync();
        for (const notification of scheduled) {
            if (notification.content.data?.medicationId === medicationId) {
                await Notifications.cancelScheduledNotificationAsync(notification.identifier);
            }
        }
    },

    // Cancel all
    async cancelAll() {
        await Notifications.cancelAllScheduledNotificationsAsync();
    }
};
