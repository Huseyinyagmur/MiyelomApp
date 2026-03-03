import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AdminDashboard from '../screens/admin/AdminDashboard';
import AddUserScreen from '../screens/admin/AddUserScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import PatientDataScreen from '../screens/admin/PatientDataScreen';
import AddContentScreen from '../screens/admin/AddContentScreen';
import ReviewsScreen from '../screens/admin/ReviewsScreen';

const Stack = createNativeStackNavigator();

const AdminStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
            <Stack.Screen name="AddUser" component={AddUserScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="PatientData" component={PatientDataScreen} />
            <Stack.Screen name="AddContent" component={AddContentScreen} />
            <Stack.Screen name="Reviews" component={ReviewsScreen} />
        </Stack.Navigator>
    );
};

export default AdminStack;
