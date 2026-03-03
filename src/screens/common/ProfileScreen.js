import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, Image, TextInput, Alert, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Slider from '@react-native-community/slider';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

import CustomButton from '../../components/CustomButton';
import CustomCard from '../../components/CustomCard';
import { AuthContext } from '../../context/AuthContext';
import { colors } from '../../theme/colors';

const ProfileScreen = ({ navigation }) => {
    const { user, userRole, userData, logout } = useContext(AuthContext);

    const [fontSize, setFontSize] = useState(userData?.fontSize || 16);
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // AuthContext'ten gelen veriler (userData) yüklendikçe state'e atıyoruz
    useEffect(() => {
        if (userData) {
            setFontSize(userData.fontSize || 16);
        }
    }, [userData]);

    const handleSaveSettings = async () => {
        if (!auth().currentUser) return;
        setLoading(true);
        try {
            await firestore().collection('users').doc(auth().currentUser.uid).update({
                fontSize
            });
            Alert.alert('Başarılı', 'Görünüm ayarları başarıyla kaydedildi.');
        } catch (error) {
            console.error(error);
            // Belge yoksa oluşturarak kaydetmeyi dene
            try {
                await firestore().collection('users').doc(auth().currentUser.uid).set({ fontSize }, { merge: true });
                Alert.alert('Başarılı', 'Görünüm ayarları başarıyla kaydedildi.');
            } catch (innerError) {
                Alert.alert('Hata', 'Görünüm ayarları kaydedilemedi.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async () => {
        if (!newPassword || newPassword.length < 6) {
            Alert.alert('Hata', 'Lütfen en az 6 karakterli bir yeni şifre girin.');
            return;
        }
        setLoading(true);
        try {
            await auth().currentUser.updatePassword(newPassword);
            Alert.alert('Başarılı', 'Şifreniz başarıyla güncellendi.');
            setNewPassword('');
        } catch (error) {
            console.error(error);
            if (error.code === 'auth/requires-recent-login') {
                Alert.alert('Güvenlik', 'Şifre değiştirmek için lütfen çıkış yapıp tekrar giriş yapın.');
            } else {
                Alert.alert('Hata', 'Şifre güncellenemedi: ' + error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={28} color={colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Profilim</Text>
                <View style={{ width: 28 }} />
            </View>

            {(!userData && !user) ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={{ marginTop: 10, color: '#666' }}>Profil Yükleniyor...</Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>

                    {/* Profil Fotoğrafı ve Bilgiler */}
                    <View style={styles.profileHeader}>
                        <View style={styles.imageContainer}>
                            <Icon name="account-circle" size={100} color={colors.primary} />
                        </View>
                        <Text style={styles.nameText}>
                            {userRole === 'admin'
                                ? 'Yönetici'
                                : (userData?.name || userData?.email?.split('@')[0] || 'Değerli Hastamız')}
                        </Text>
                        <Text style={styles.roleText}>{userRole === 'admin' ? 'Admin Paneli' : 'Kayıtlı Hasta'}</Text>
                    </View>

                    {/* Görünüm Ayarları */}
                    <CustomCard>
                        <Text style={styles.sectionTitle}>Görünüm Ayarları</Text>

                        <View style={styles.sliderContainer}>
                            <View style={styles.settingInfo}>
                                <Icon name="format-font-size-increase" size={24} color={colors.text} style={styles.settingIcon} />
                                <Text style={styles.settingText}>Yazı Boyutu ({Math.round(fontSize)}px)</Text>
                            </View>
                            <Slider
                                style={styles.slider}
                                minimumValue={12}
                                maximumValue={24}
                                step={1}
                                value={fontSize}
                                onValueChange={setFontSize}
                                minimumTrackTintColor={colors.primary}
                                maximumTrackTintColor="#000000"
                            />
                        </View>
                        <CustomButton
                            title={loading ? "Kaydediliyor..." : "Ayarları Kaydet"}
                            onPress={handleSaveSettings}
                            style={{ marginTop: 15 }}
                            disabled={loading}
                        />
                    </CustomCard>

                    {/* Şifre Güncelleme */}
                    <CustomCard>
                        <Text style={styles.sectionTitle}>Şifre Güncelleme</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Yeni Şifre (En az 6 karakter)"
                            secureTextEntry
                            value={newPassword}
                            onChangeText={setNewPassword}
                        />
                        <CustomButton
                            title={loading ? "Güncelleniyor..." : "Şifreyi Güncelle"}
                            onPress={handlePasswordChange}
                            style={styles.updateBtn}
                            disabled={loading}
                        />
                    </CustomCard>

                    <CustomButton
                        title="Çıkış Yap"
                        onPress={logout}
                        style={styles.logoutBtn}
                    />

                </ScrollView>
            )}
        </SafeAreaView>
    );
};

// ... style tanımlamaları (TouchableOpacity eksikliğine karşı ekliyoruz)
import { TouchableOpacity } from 'react-native';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.lightGray,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 15,
        backgroundColor: colors.background,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text,
    },
    backBtn: {
        padding: 5,
    },
    scrollContent: {
        paddingBottom: 30,
    },
    profileHeader: {
        alignItems: 'center',
        paddingVertical: 20,
        backgroundColor: colors.background,
        marginBottom: 10,
    },
    imageContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: colors.lightGray,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    nameText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
    },
    roleText: {
        fontSize: 16,
        color: '#666',
        marginTop: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 15,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    settingIcon: {
        marginRight: 10,
    },
    settingText: {
        fontSize: 16,
        color: colors.text,
    },
    sliderContainer: {
        marginTop: 5,
    },
    slider: {
        width: '100%',
        height: 40,
        marginTop: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        padding: 12,
        marginBottom: 10,
        backgroundColor: '#fafafa',
    },
    updateBtn: {
        width: '100%',
        marginTop: 10,
        borderRadius: 14, // Match Login screen input radiuses
    },
    logoutBtn: {
        marginTop: 20,
        borderRadius: 14,
    }
});

export default ProfileScreen;
