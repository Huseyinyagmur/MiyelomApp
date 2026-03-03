import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import PatientDashboard from '../screens/patient/PatientDashboard';
import ProfileScreen from '../screens/common/ProfileScreen';
import PatientEducationScreen from '../screens/patient/PatientEducationScreen';
import SuggestionsListScreen from '../screens/patient/SuggestionsListScreen';
import DiaryFormScreen from '../screens/patient/DiaryFormScreen';
import DietExerciseFormScreen from '../screens/patient/DietExerciseFormScreen';
import AppReviewScreen from '../screens/patient/AppReviewScreen';

const Stack = createNativeStackNavigator();

const PatientStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="PatientDashboard" component={PatientDashboard} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="PatientEducation" component={PatientEducationScreen} />
            <Stack.Screen name="SuggestionsList" component={SuggestionsListScreen} />
            <Stack.Screen name="DiaryForm" component={DiaryFormScreen} />
            <Stack.Screen name="DietExerciseForm" component={DietExerciseFormScreen} />
            <Stack.Screen name="AppReview" component={AppReviewScreen} />
        </Stack.Navigator>
    );
};

export default PatientStack;
