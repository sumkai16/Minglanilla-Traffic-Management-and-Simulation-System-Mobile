import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import api from '../../services/auth';

const statusColors: Record<string, string> = {
    pending: '#f59e0b',
    assigned: '#3b82f6',
    in_progress: '#8b5cf6',
    for_verification: '#06b6d4',
    verified: '#10b981',
    resolved: '#22c55e',
    rejected: '#ef4444',
};

export default function EnforcerReportsScreen() {
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const response = await api.get('/enforcer/reports');
            setReports(response.data);
        } catch (error) {
            console.error('Failed to fetch enforcer reports:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchReports();
    };

    const updateStatus = async (id: number, status: string) => {
        try {
            await api.put(`/enforcer/reports/${id}/status`, { status });
            Alert.alert('Success', 'Status updated successfully.');
            fetchReports();
        } catch (error) {
            Alert.alert('Error', 'Failed to update status.');
        }
    };

    const confirmStatusUpdate = (id: number, status: string) => {
        Alert.alert(
            'Update Status',
            `Set this report to "${status}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Confirm', onPress: () => updateStatus(id, status) },
            ]
        );
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#1e40af" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.back}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Assigned Reports</Text>
                <View style={{ width: 60 }} />
            </View>

            <FlatList
                data={reports}
                keyExtractor={(item) => item.id.toString()}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <Text style={styles.empty}>No reports assigned yet.</Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.issueType}>
                                {item.issue_type.replace(/_/g, ' ').toUpperCase()}
                            </Text>
                            <View style={[
                                styles.badge,
                                { backgroundColor: statusColors[item.status] || '#94a3b8' }
                            ]}>
                                <Text style={styles.badgeText}>{item.status}</Text>
                            </View>
                        </View>

                        <Text style={styles.location}>📍 {item.location}</Text>
                        <Text style={styles.description} numberOfLines={2}>
                            {item.description}
                        </Text>
                        <Text style={styles.date}>
                            {new Date(item.created_at).toLocaleDateString()}
                        </Text>

                        {item.status === 'assigned' && (
                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => confirmStatusUpdate(item.id, 'in_progress')}
                            >
                                <Text style={styles.actionButtonText}>Mark In Progress</Text>
                            </TouchableOpacity>
                        )}

                        {item.status === 'in_progress' && (
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: '#22c55e' }]}
                                onPress={() => confirmStatusUpdate(item.id, 'resolved')}
                            >
                                <Text style={styles.actionButtonText}>Mark Resolved</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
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
    list: { padding: 16, gap: 12 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    issueType: { fontSize: 13, fontWeight: 'bold', color: '#1e293b', flex: 1 },
    badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
    badgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    location: { fontSize: 13, color: '#475569', marginBottom: 4 },
    description: { fontSize: 13, color: '#64748b', marginBottom: 4 },
    date: { fontSize: 12, color: '#94a3b8', marginBottom: 8 },
    actionButton: {
        backgroundColor: '#1e40af',
        borderRadius: 8,
        padding: 10,
        alignItems: 'center',
        marginTop: 8,
    },
    actionButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
});