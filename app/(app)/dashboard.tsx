import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { getUser, logout } from '../../services/auth';

export default function DashboardScreen() {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        const u = await getUser();
        setUser(u);
    };

    const handleLogout = async () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await logout();
                    router.replace('/(auth)/login');
                },
            },
        ]);
    };

    const isEnforcer = user?.role === 'enforcer';

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>MITCOM</Text>
                    <Text style={styles.headerSub}>Minglanilla Traffic Management</Text>
                </View>
                <TouchableOpacity onPress={handleLogout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
                <Text style={styles.welcome}>
                    Welcome, {user?.first_name}!
                </Text>
                <Text style={styles.role}>
                    {isEnforcer ? '🚔 Enforcer' : '👤 Citizen'}
                </Text>

                <View style={styles.menuGrid}>
                    {!isEnforcer && (
                        <>
                            <TouchableOpacity
                                style={styles.menuCard}
                                onPress={() => router.push('/(app)/reports')}
                            >
                                <Text style={styles.menuIcon}>📋</Text>
                                <Text style={styles.menuLabel}>My Reports</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.menuCard}
                                onPress={() => router.push('/(app)/submit-report')}
                            >
                                <Text style={styles.menuIcon}>📝</Text>
                                <Text style={styles.menuLabel}>Submit Report</Text>
                            </TouchableOpacity>
                        </>
                    )}

                    {isEnforcer && (
                        <TouchableOpacity
                            style={styles.menuCard}
                            onPress={() => router.push('/(app)/enforcer-reports')}
                        >
                            <Text style={styles.menuIcon}>🚨</Text>
                            <Text style={styles.menuLabel}>Assigned Reports</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        style={styles.menuCard}
                        onPress={() => router.push('/(app)/advisories')}
                    >
                        <Text style={styles.menuIcon}>📢</Text>
                        <Text style={styles.menuLabel}>Advisories</Text>
                    </TouchableOpacity>
                </View>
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
    headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    headerSub: { color: '#93c5fd', fontSize: 11 },
    logoutText: { color: '#93c5fd', fontSize: 14 },
    content: { padding: 24 },
    welcome: { fontSize: 22, fontWeight: 'bold', color: '#1e293b', marginBottom: 4 },
    role: { fontSize: 14, color: '#64748b', marginBottom: 24 },
    menuGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    menuCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        width: '47%',
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    menuIcon: { fontSize: 32, marginBottom: 8 },
    menuLabel: { fontSize: 13, fontWeight: '600', color: '#1e293b', textAlign: 'center' },
});