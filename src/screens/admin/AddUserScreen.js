import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme/colors';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const AddUserScreen = ({ navigation }) => {
    const [patients, setPatients] = useState([]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // Firestore'dan gerçek zamanlı hastaları çek
    useEffect(() => {
        const subscriber = firestore()
            .collection('users')
            .where('role', '==', 'hasta')
            .onSnapshot(querySnapshot => {
                const usersList = [];
                if (querySnapshot) {
                    querySnapshot.forEach(documentSnapshot => {
                        usersList.push({
                            ...documentSnapshot.data(),
                            id: documentSnapshot.id,
                        });
                    });
                }
                setPatients(usersList);
            }, error => {
                console.error("Firestore okuma hatası:", error);
            });

        return () => subscriber();
    }, []);

    const handleAddUser = async () => {
        if (!name || !email || !password) {
            Alert.alert('Hata', 'Lütfen tüm alanları doldurun.');
            return;
        }
        setLoading(true);

        try {
            const userCredential = await auth().createUserWithEmailAndPassword(email, password);
            const uid = userCredential.user.uid;

            // Kullanıcının rolünü ve diğer bilgilerini Firestore'a kaydet (users koleksiyonu)
            await firestore().collection('users').doc(uid).set({
                name: name,
                email: email,
                role: 'hasta',
                lastLogin: 'Henüz giriş yapmadı',
                createdAt: firestore.FieldValue.serverTimestamp()
            });

            Alert.alert(
                'Başarılı',
                'Hasta sisteme eklendi. Güvenlik gereği oturumunuz kapatılacaktır, lütfen tekrar giriş yapın.',
                [
                    {
                        text: 'Tamam',
                        onPress: async () => {
                            await auth().signOut();
                        }
                    }
                ]
            );

            // Text girdilerini temizle (Gerçi çıkış yapılacağı için sayfa unmount olacak ama temiz kalmasında fayda var)
            setName('');
            setEmail('');
            setPassword('');

        } catch (error) {
            console.error(error);
            if (error.code === 'auth/email-already-in-use') {
                Alert.alert('Hata', 'Bu e-posta adresi zaten kullanımda.');
            } else if (error.code === 'auth/weak-password') {
                Alert.alert('Hata', 'Şifre çok zayıf. En az 6 karakter girin.');
            } else {
                Alert.alert('Hata', 'Kullanıcı oluşturulamadı: ' + error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = (id) => {
        Alert.alert(
            'Kullanıcıyı Sil',
            'Bu hastanın veritabanı kaydını silmek istediğinize emin misiniz? (Guvenlik sebebiyle Firebase Auth kaydını Firebase Console üzerinden de manuel silmelisiniz)',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Sil',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await firestore().collection('users').doc(id).delete();
                        } catch (error) {
                            console.error('Silme hatası:', error);
                            Alert.alert('Hata', 'Veri silinemedi.');
                        }
                    }
                }
            ]
        );
    };

    const renderPatient = ({ item }) => {
        let lastLoginText = item.lastLogin || 'Bilinmiyor';
        // Firestore objesi olup olmadığını kontrol et
        if (item.lastLogin && typeof item.lastLogin.toDate === 'function') {
            lastLoginText = item.lastLogin.toDate().toLocaleString('tr-TR');
        } else if (item.lastLogin && item.lastLogin._seconds) {
            // Timestamp parse forması
            lastLoginText = new Date(item.lastLogin._seconds * 1000).toLocaleString('tr-TR');
        }

        return (
            <View style={styles.patientCard}>
                <View style={styles.patientInfo}>
                    <Text style={styles.patientName}>{item.name}</Text>
                    <Text style={styles.patientUsername}>{item.email}</Text>
                    <Text style={styles.patientLogin}>Son Giriş: {lastLoginText}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteUser(item.id)} style={styles.deleteBtn}>
                    <Icon name="delete-outline" size={24} color="#d32f2f" />
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={28} color={colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Kullanıcı Yönetimi</Text>
                <View style={{ width: 28 }} />
            </View>

            <View style={styles.formContainer}>
                <Text style={styles.sectionTitle}>Yeni Hasta Ekle (Firebase)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ad Soyad"
                    value={name}
                    onChangeText={setName}
                />
                <TextInput
                    style={styles.input}
                    placeholder="E-posta Adresi"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />
                <TextInput
                    style={styles.input}
                    placeholder="Şifre (Min 6 Karakter)"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />
                <TouchableOpacity
                    style={[styles.addBtn, loading && styles.disabledBtn]}
                    onPress={handleAddUser}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={colors.background} />
                    ) : (
                        <Text style={styles.addBtnText}>Kaydet</Text>
                    )}
                </TouchableOpacity>
            </View>

            <View style={styles.listContainer}>
                <Text style={styles.sectionTitle}>Kayıtlı Hastalar</Text>
                <FlatList
                    data={patients}
                    keyExtractor={item => item.id}
                    renderItem={renderPatient}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <Text style={{ textAlign: 'center', marginTop: 20, color: '#666' }}>
                            Henüz hasta bulunmuyor.
                        </Text>
                    }
                />
            </View>
        </SafeAreaView>
    );
};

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
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text,
    },
    backBtn: {
        padding: 5,
    },
    formContainer: {
        backgroundColor: colors.background,
        padding: 15,
        margin: 15,
        borderRadius: 10,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 15,
    },
    input: {
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        padding: 12,
        marginBottom: 10,
        backgroundColor: '#fafafa',
    },
    addBtn: {
        backgroundColor: colors.primary,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 5,
    },
    disabledBtn: {
        backgroundColor: '#ccc',
    },
    addBtnText: {
        color: colors.background,
        fontSize: 16,
        fontWeight: 'bold',
    },
    listContainer: {
        flex: 1,
        paddingHorizontal: 15,
    },
    patientCard: {
        flexDirection: 'row',
        backgroundColor: colors.background,
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        alignItems: 'center',
        justifyContent: 'space-between',
        elevation: 1,
    },
    patientInfo: {
        flex: 1,
    },
    patientName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text,
    },
    patientUsername: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    patientLogin: {
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
    deleteBtn: {
        padding: 10,
    }
});

export default AddUserScreen;
