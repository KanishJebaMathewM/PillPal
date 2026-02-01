import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';

export default function AddProfileScreen({ onBack, onAddProfile }) {
    const [name, setName] = useState('');
    const [relationship, setRelationship] = useState('');

    const handleSave = () => {
        if (onAddProfile) {
            onAddProfile({ name, relationship });
        }
        onBack();
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Add Family Member</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Grandma"
                            value={name}
                            onChangeText={setName}
                            placeholderTextColor="#ADB5BD"
                        />
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Relationship</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Mother"
                            value={relationship}
                            onChangeText={setRelationship}
                            placeholderTextColor="#ADB5BD"
                        />
                    </View>

                    <View style={styles.infoBox}>
                        <Text style={styles.infoText}>
                            Adding a family member allows you to track their medications and appointments separately.
                        </Text>
                    </View>
                </KeyboardAvoidingView>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.saveButton, (!name) && styles.saveButtonDisabled]}
                    onPress={handleSave}
                    disabled={!name}
                >
                    <Text style={styles.saveButtonText}>Save Profile</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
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
    keyboardView: {
        flex: 1,
    },
    formGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6C757D',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: '#1A1A2E',
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    infoBox: {
        backgroundColor: '#FCE4F3',
        borderRadius: 12,
        padding: 16,
        marginTop: 8,
    },
    infoText: {
        fontSize: 14,
        color: '#E91E8C',
        lineHeight: 20,
    },
    footer: {
        padding: 24,
        borderTopWidth: 1,
        borderTopColor: '#F1F3F4',
    },
    saveButton: {
        backgroundColor: '#E91E8C',
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveButtonDisabled: {
        backgroundColor: '#F8BBD0',
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
