import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Dimensions, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../../context/AuthContext';
import { colors } from '../../theme/colors';

const { width } = Dimensions.get('window');
const SPACING = 15;
const ITEM_WIDTH = (width - SPACING * 3) / 2; // 2 sütunlu grid

const menuItems = [
    { id: '1', title: 'Kullanıcı Ekle', icon: 'account-plus', screen: 'AddUser' },
    { id: '2', title: 'Eğitimler', icon: 'book-open-variant', screen: 'AddContent', params: { type: 'education' } },
    { id: '3', title: 'Bilgi Paylaşımı', icon: 'share-variant', screen: 'AddContent', params: { type: 'suggestion' } },
    { id: '4', title: 'Hasta Verileri', icon: 'clipboard-pulse', screen: 'PatientData' },
    { id: '5', title: 'Hatırlatmalar', icon: 'bell-ring', screen: 'AddContent', params: { type: 'suggestion' } },
    { id: '6', title: 'Öneriler', icon: 'lightbulb-on', screen: 'AddContent', params: { type: 'suggestion' } },
    { id: '7', title: 'Görüşler', icon: 'star-circle', screen: 'Reviews' },
];

const AdminDashboard = ({ navigation }) => {
    const { logout } = useContext(AuthContext);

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
                            <Icon name="shield-account" size={20} color="#EB9A85" />
                        </View>
                        <Text style={styles.headerTitle}>Yönetici Paneli</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.logoutBtn}>
                        <Icon name="account-circle" size={32} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.welcomeContainer}>
                    <Text style={styles.welcomeSubtitle}>Sistem Yönetimi</Text>
                    <Text style={styles.welcomeTitle}>Hoş Geldiniz, Admin!</Text>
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
        backgroundColor: colors.lightGray,
    },
    topVibrantHeader: {
        backgroundColor: '#EB9A85', // Vibrant brand color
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
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        elevation: 3,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    logoutBtn: {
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
        marginBottom: 10,
        color: '#EB9A85',
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        textAlign: 'center',
    },
});

export default AdminDashboard;
