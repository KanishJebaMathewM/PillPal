import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    StatusBar,
    Alert,
    Platform,
    Modal,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AddMedicationScreen({ onAddMedication, profiles = [] }) {
    const [medicineName, setMedicineName] = useState('');
    const [dosage, setDosage] = useState('');
    const [form, setForm] = useState('Tablet');
    const [times, setTimes] = useState(['08:00']);
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState('');
    const [selectedProfile, setSelectedProfile] = useState('Self');
    const [notes, setNotes] = useState('');
    const [datePickerMode, setDatePickerMode] = useState(null); // 'start' | 'end' | null
    const [activeTimeIndex, setActiveTimeIndex] = useState(null); // Index of time being edited, or null

    const forms = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Drops'];
    // Use profile names from the profiles prop

    const addTime = () => {
        setTimes([...times, '08:00']);
    };

    const removeTime = (index) => {
        setTimes(times.filter((_, i) => i !== index));
    };

    const updateTime = (index, value) => {
        const newTimes = [...times];
        newTimes[index] = value;
        setTimes(newTimes);
    };

    const onTimeChange = (event, selectedDate) => {
        const index = activeTimeIndex;
        setActiveTimeIndex(null);

        if (event.type === 'set' && selectedDate) {
            const hours = selectedDate.getHours().toString().padStart(2, '0');
            const minutes = selectedDate.getMinutes().toString().padStart(2, '0');
            updateTime(index, `${hours}:${minutes}`);
        }
    };

    const handleDateChange = (event, selectedDate) => {
        // Obsolete handler
    };

    const handleSave = () => {
        if (!medicineName || !dosage) {
            Alert.alert('Error', 'Please enter medicine name and dosage.');
            return;
        }

        const medication = {
            id: Date.now(), // Generate a unique ID
            name: medicineName,
            dosage,
            form: `1 ${form}`,
            time: times[0] || '08:00 AM',
            taken: false,
            // Store additional info for future use
            allTimes: times,
            startDate,
            endDate,
            profile: selectedProfile,
            notes,
        };

        if (onAddMedication) {
            onAddMedication(medication);
        }

        // Reset form
        setMedicineName('');
        setDosage('');
        setForm('Tablet');
        setTimes(['08:00']);
        setNotes('');

        Alert.alert('Success', `${medicineName} has been added to your medications.`);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header Removed */}


            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Medicine Name */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Medicine Name</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Enter medicine name"
                        placeholderTextColor="#ADB5BD"
                        value={medicineName}
                        onChangeText={setMedicineName}
                    />
                </View>

                {/* Dosage */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Dosage</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="e.g., 500mg, 10ml"
                        placeholderTextColor="#ADB5BD"
                        value={dosage}
                        onChangeText={setDosage}
                    />
                </View>

                {/* Form */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Form</Text>
                    <View style={styles.chipContainer}>
                        {forms.map((f) => (
                            <TouchableOpacity
                                key={f}
                                style={[styles.chip, form === f && styles.chipSelected]}
                                onPress={() => setForm(f)}
                            >
                                <Text style={[styles.chipText, form === f && styles.chipTextSelected]}>
                                    {f}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Times */}
                <View style={styles.inputGroup}>
                    <View style={styles.labelRow}>
                        <Text style={styles.label}>Time(s) per Day</Text>
                        <TouchableOpacity onPress={addTime}>
                            <Text style={styles.addButton}>+ Add Time</Text>
                        </TouchableOpacity>
                    </View>
                    {times.map((time, index) => (
                        <View key={index} style={styles.timeRow}>
                            <TouchableOpacity
                                style={[styles.textInput, styles.timeInput]}
                                onPress={() => setActiveTimeIndex(index)}
                            >
                                <Text style={{ fontSize: 16, color: '#1A1A2E' }}>
                                    {time || 'Select Time'}
                                </Text>
                            </TouchableOpacity>
                            {times.length > 1 && (
                                <TouchableOpacity
                                    style={styles.removeButton}
                                    onPress={() => removeTime(index)}
                                >
                                    <Text style={styles.removeText}>✕</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ))}
                </View>

                {/* Start Date */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Start Date</Text>
                    <TouchableOpacity
                        style={styles.textInput}
                        onPress={() => setDatePickerMode('start')}
                    >
                        <Text style={{ fontSize: 16, color: startDate ? '#1A1A2E' : '#ADB5BD' }}>
                            {startDate || 'Select Date'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* End Date (Optional) */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>End Date <Text style={styles.optional}>(Optional)</Text></Text>
                    <TouchableOpacity
                        style={styles.textInput}
                        onPress={() => setDatePickerMode('end')}
                    >
                        <Text style={{ fontSize: 16, color: endDate ? '#1A1A2E' : '#ADB5BD' }}>
                            {endDate || 'Select End Date'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Assign to Profile */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Assign to Profile</Text>
                    <View style={styles.chipContainer}>
                        {profiles.map((profile) => (
                            <TouchableOpacity
                                key={profile.id}
                                style={[styles.chip, selectedProfile === profile.name && styles.chipSelected]}
                                onPress={() => setSelectedProfile(profile.name)}
                            >
                                <Text style={[styles.chipText, selectedProfile === profile.name && styles.chipTextSelected]}>
                                    {profile.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Notes (Optional) */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Notes <Text style={styles.optional}>(Optional)</Text></Text>
                    <TextInput
                        style={[styles.textInput, styles.textArea]}
                        placeholder="e.g., Take after food"
                        placeholderTextColor="#ADB5BD"
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        numberOfLines={3}
                    />
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSave}
                    activeOpacity={0.8}
                >
                    <Text style={styles.saveButtonText}>Save Medication</Text>
                </TouchableOpacity>

                <View style={styles.bottomPadding} />
            </ScrollView>

            <Modal
                visible={!!datePickerMode}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setDatePickerMode(null)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setDatePickerMode(null)}
                >
                    <View style={styles.modalContent}>
                        <Calendar
                            current={datePickerMode === 'start' ? startDate || new Date().toISOString().split('T')[0] : endDate || new Date().toISOString().split('T')[0]}
                            onDayPress={(day) => {
                                if (datePickerMode === 'start') {
                                    setStartDate(day.dateString);
                                } else {
                                    setEndDate(day.dateString);
                                }
                                setDatePickerMode(null);
                            }}
                            markedDates={{
                                [datePickerMode === 'start' ? startDate : endDate]: { selected: true, disableTouchEvent: true, selectedDotColor: 'orange' }
                            }}
                            theme={{
                                backgroundColor: '#ffffff',
                                calendarBackground: '#ffffff',
                                textSectionTitleColor: '#b6c1cd',
                                selectedDayBackgroundColor: '#E91E8C',
                                selectedDayTextColor: '#ffffff',
                                todayTextColor: '#E91E8C',
                                dayTextColor: '#2d4150',
                                textDisabledColor: '#d9e1e8',
                                dotColor: '#00adf5',
                                selectedDotColor: '#ffffff',
                                arrowColor: '#E91E8C',
                                disabledArrowColor: '#d9e1e8',
                                monthTextColor: '#E91E8C',
                                indicatorColor: '#E91E8C',
                                textDayFontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
                                textMonthFontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
                                textDayHeaderFontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
                                textDayFontWeight: '300',
                                textMonthFontWeight: 'bold',
                                textDayHeaderFontWeight: '300',
                                textDayFontSize: 16,
                                textMonthFontSize: 16,
                                textDayHeaderFontSize: 16
                            }}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>

            {activeTimeIndex !== null && (
                <DateTimePicker
                    value={(() => {
                        const [h, m] = times[activeTimeIndex].split(':');
                        const d = new Date();
                        d.setHours(parseInt(h, 10));
                        d.setMinutes(parseInt(m, 10));
                        return d;
                    })()}
                    mode="time"
                    display="spinner"
                    is24Hour={true}
                    onChange={onTimeChange}
                />
            )}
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
        paddingHorizontal: 24,
        paddingVertical: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F4',
    },
    backButton: {
        paddingVertical: 4,
    },
    backText: {
        fontSize: 16,
        color: '#E91E8C',
        fontWeight: '500',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1A1A2E',
    },
    placeholder: {
        width: 60,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingTop: 24,
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1A1A2E',
        marginBottom: 8,
    },
    optional: {
        fontSize: 12,
        fontWeight: '400',
        color: '#ADB5BD',
    },
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    addButton: {
        fontSize: 14,
        color: '#E91E8C',
        fontWeight: '500',
    },
    textInput: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#1A1A2E',
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    timeInput: {
        flex: 1,
        marginRight: 8,
        marginBottom: 0,
    },
    removeButton: {
        width: 40,
        height: 48,
        backgroundColor: '#FEE2E2',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    removeText: {
        fontSize: 16,
        color: '#DC2626',
        fontWeight: '600',
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    chipSelected: {
        backgroundColor: '#FCE4F3',
        borderColor: '#E91E8C',
    },
    chipText: {
        fontSize: 14,
        color: '#6C757D',
        fontWeight: '500',
    },
    chipTextSelected: {
        color: '#E91E8C',
    },
    saveButton: {
        backgroundColor: '#E91E8C',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    bottomPadding: {
        height: 40,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContent: {
        width: '100%',
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
});
