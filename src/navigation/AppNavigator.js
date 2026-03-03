import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';

import AdminStack from './AdminStack';
import PatientStack from './PatientStack';
import LoginScreen from '../screens/auth/LoginScreen';
import { colors } from '../theme/colors';
import { AuthContext } from '../context/AuthContext';

const Stack = createNativeStackNavigator();

const AuthStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
);

const AppNavigator = () => {
    const { user, userRole, isLoading } = useContext(AuthContext);

    // KURAL 1: Yükleme Ekranı
    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {/* KURAL 2: Koşullu Render Mantığı */}
            {!user ? (
                <AuthStack />
            ) : userRole === 'admin' ? (
                <AdminStack />
            ) : (
                <PatientStack />
            )}
        </NavigationContainer>
    );
};

export default AppNavigator;
