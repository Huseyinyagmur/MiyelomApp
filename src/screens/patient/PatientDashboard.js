import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Dimensions, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';

const { width } = Dimensions.get('window');
const SPACING = 15;
const ITEM_WIDTH = (width - SPACING * 3) / 2;

const menuItems = [
    { id: '1', title: 'Profilim', icon: 'account', screen: 'Profile' },
    { id: '2', title: 'Eğitimlerim', icon: 'book-open-page-variant', screen: 'PatientEducation' },
    { id: '3', title: 'Bilgi Paylaşımı & Öneriler', icon: 'share-variant', screen: 'SuggestionsList', params: { type: 'suggestion' } },
    { id: '4', title: 'Beslenme ve Egzersiz', icon: 'food-apple', screen: 'DietExerciseForm' },
    { id: '6', title: 'Günlüğüm', icon: 'notebook', screen: 'DiaryForm' },
    { id: '8', title: 'Görüşlerim', icon: 'star-circle-outline', screen: 'AppReview' },
];

const PatientDashboard = ({ navigation }) => {
    const { userData } = useContext(AuthContext);
    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => {
                if (item.screen) {
                    navigation.navigate(item.screen, item.params);
                }
            }}
        >
            <Icon name={item.icon} size={40} color={colors.primary} style={styles.icon} />
            <Text style={styles.cardTitle}>{item.title}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.topVibrantHeader}>
                <View style={styles.headerRow}>
                    <View style={styles.headerLeft}>
                        <View style={styles.logoCircle}>
                            <Icon name="ribbon" size={20} color="#EB9A85" />
                        </View>
                        <Text style={styles.headerTitle}>Miyelom Takip</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.profileBtn}>
                        <Icon name="account-circle" size={32} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.welcomeContainer}>
                    <Text style={styles.welcomeSubtitle}>Tekrar Hoş Geldiniz,</Text>
                    <Text style={styles.welcomeTitle}>{userData?.name || userData?.email?.split('@')[0] || 'Değerli Hastamız'}!</Text>
                </View>
            </View>

            <FlatList
                data={menuItems}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                numColumns={2}
                contentContainerStyle={styles.gridContainer}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F5F6FA', // Login ile aynı arka plan
    },
    topVibrantHeader: {
        backgroundColor: '#EB9A85', // Vibrant brand color from Login Screen
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        paddingTop: 15,
        paddingBottom: 25,
        paddingHorizontal: 20,
        elevation: 5,
        shadowColor: '#EB9A85',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        marginBottom: 10,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoCircle: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#FFFFFF', // White circle, colored icon
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        elevation: 3,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF', // White text to contrast with vibrant background
    },
    profileBtn: {
        padding: 5,
    },
    welcomeContainer: {
        marginTop: 5,
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 4,
    },
    welcomeTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    gridContainer: {
        padding: SPACING,
    },
    card: {
        backgroundColor: '#fff',
        width: ITEM_WIDTH,
        height: ITEM_WIDTH * 0.9,
        marginRight: SPACING,
        marginBottom: SPACING,
        borderRadius: 20, // Login card ile uyumlu köşeler
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
        elevation: 6, // Biraz daha derin bir gölge
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    icon: {
        marginBottom: 12,
        color: '#EB9A85', // Tüm ikonları login buton rengi yaptık
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#444',
        textAlign: 'center',
    },
});

export default PatientDashboard;
