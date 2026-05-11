import { Stack, router } from 'expo-router';
import { useEffect } from 'react';
import { getUser } from '../services/auth';

export default function RootLayout() {
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const user = await getUser();
        if (user) {
            router.replace('/(app)/dashboard');
        } else {
            router.replace('/(auth)/login');
        }
    };

    return (
        <Stack screenOptions={{ headerShown: false }} />
    );
}