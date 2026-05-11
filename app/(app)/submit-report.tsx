import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import api from '../../services/auth';

const ISSUE_TYPES = [
    { label: 'Accident', value: 'accident' },
    { label: 'Road Damage', value: 'road_damage' },
    { label: 'Traffic Obstruction', value: 'traffic_obstruction' },
    { label: 'Traffic Violation', value: 'traffic_violation' },
    { label: 'Traffic Signal Problem', value: 'traffic_signal_problem' },
    { label: 'Reckless Driving', value: 'reckless_driving' },
    { label: 'Public Safety', value: 'public_safety' },
];

export default function SubmitReportScreen() {
    const [issueType, setIssueType] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!issueType || !description || !location || !latitude || !longitude) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }

        setLoading(true);
        try {
            await api.post('/reports', {
                issue_type: issueType,
                description,
                location,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
            });
            Alert.alert('Success', 'Report submitted successfully.', [
                { text: 'OK', onPress: () => router.back() },
            ]);
        } catch (error: any) {
            const message = error.response?.data?.message || 'Failed to submit report.';
            Alert.alert('Error', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.back}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Submit Report</Text>
                <View style={{ width: 60 }} />
            </View>

            <ScrollView style={styles.content}>
                <Text style={styles.label}>Issue Type</Text>
                <View style={styles.typeGrid}>
                    {ISSUE_TYPES.map((type) => (
                        <TouchableOpacity
                            key={type.value}
                            style={[
                                styles.typeButton,
                                issueType === type.value && styles.typeButtonActive,
                            ]}
                            onPress={() => setIssueType(type.value)}
                        >
                            <Text style={[
                                styles.typeButtonText,
                                issueType === type.value && styles.typeButtonTextActive,
                            ]}>
                                {type.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.label}>Description</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Describe the incident..."
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={4}
                />

                <Text style={styles.label}>Location</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. Poblacion, Minglanilla"
                    value={location}
                    onChangeText={setLocation}
                />

                <Text style={styles.label}>Latitude</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. 10.2429"
                    value={latitude}
                    onChangeText={setLatitude}
                    keyboardType="numeric"
                />

                <Text style={styles.label}>Longitude</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. 123.7948"
                    value={longitude}
                    onChangeText={setLongitude}
                    keyboardType="numeric"
                />

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.buttonText}>Submit Report</Text>
                    }
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9' },
    header: {
        backgroundColor: '#1e40af',
        paddingTop: 56,
        paddingBottom: 16,
        paddingHorizontal: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    back: { color: '#93c5fd', fontSize: 14, width: 60 },
    content: { padding: 24 },
    label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 12 },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
    },
    textArea: { height: 100, textAlignVertical: 'top' },
    typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    typeButton: {
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: '#fff',
    },
    typeButtonActive: { backgroundColor: '#1e40af', borderColor: '#1e40af' },
    typeButtonText: { fontSize: 13, color: '#374151' },
    typeButtonTextActive: { color: '#fff' },
    button: {
        backgroundColor: '#1e40af',
        borderRadius: 8,
        padding: 14,
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 48,
    },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});