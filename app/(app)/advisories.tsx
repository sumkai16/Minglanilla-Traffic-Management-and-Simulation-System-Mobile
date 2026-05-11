import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import api from '../../services/auth';

const typeColors: Record<string, string> = {
    road_closure: '#ef4444',
    reroute: '#f59e0b',
    construction: '#f97316',
    accident: '#8b5cf6',
    special_event: '#3b82f6',
    weather: '#06b6d4',
    general: '#64748b',
};

export default function AdvisoriesScreen() {
    const [advisories, setAdvisories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchAdvisories();
    }, []);

    const fetchAdvisories = async () => {
        try {
            const response = await api.get('/advisories');
            setAdvisories(response.data);
        } catch (error) {
            console.error('Failed to fetch advisories:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchAdvisories();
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
                <Text style={styles.headerTitle}>Traffic Advisories</Text>
                <View style={{ width: 60 }} />
            </View>

            <FlatList
                data={advisories}
                keyExtractor={(item) => item.id.toString()}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <Text style={styles.empty}>No active advisories.</Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.title}>{item.title}</Text>
                            <View style={[
                                styles.badge,
                                { backgroundColor: typeColors[item.type] || '#64748b' }
                            ]}>
                                <Text style={styles.badgeText}>
                                    {item.type?.replace(/_/g, ' ')}
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.description}>{item.description}</Text>

                        {item.location && (
                            <Text style={styles.location}>📍 {item.location}</Text>
                        )}

                        {item.expires_at && (
                            <Text style={styles.expires}>
                                Expires: {new Date(item.expires_at).toLocaleDateString()}
                            </Text>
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
        alignItems: 'flex-start',
        marginBottom: 8,
        gap: 8,
    },
    title: { fontSize: 15, fontWeight: 'bold', color: '#1e293b', flex: 1 },
    badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
    badgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    description: { fontSize: 13, color: '#475569', marginBottom: 8 },
    location: { fontSize: 13, color: '#64748b', marginBottom: 4 },
    expires: { fontSize: 12, color: '#94a3b8' },
    empty: { textAlign: 'center', color: '#94a3b8', marginTop: 48 },
});