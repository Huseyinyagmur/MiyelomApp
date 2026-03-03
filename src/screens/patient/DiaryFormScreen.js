import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import firestore from '@react-native-firebase/firestore';
import SliderComponent from '../../components/SliderComponent';
import CustomButton from '../../components/CustomButton';
import CustomCard from '../../components/CustomCard';
import { colors } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';

const DiaryFormScreen = ({ navigation }) => {
    const { user } = useContext(AuthContext);
    const [painLevel, setPainLevel] = useState(0);
    const [fatigueLevel, setFatigueLevel] = useState(0);
    const [hasAppetiteLoss, setHasAppetiteLoss] = useState(null); // true/false
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    // Uygulama açıldığında veritabanındaki en son (bugünkü) veriyi çek
    useEffect(() => {
        if (!user) return;

        const unsubscribe = firestore()
            .collection('users')
            .doc(user.uid)
            .collection('daily_logs')
            .orderBy('date', 'desc')
            .limit(1)
            .onSnapshot((snapshot) => {
                if (snapshot && !snapshot.empty) {
                    const latestData = snapshot.docs[0].data();
                    setPainLevel(latestData.painLevel || 0);
                    setFatigueLevel(latestData.fatigueLevel || 0);
                    setHasAppetiteLoss(latestData.hasAppetiteLoss !== undefined ? latestData.hasAppetiteLoss : null);
                }
                setFetching(false);
            }, (error) => {
                console.error('Önceki günlük verileri çekilirken hata:', error);
                setFetching(false);
            });

        return () => unsubscribe();
    }, [user]);

    const handleSave = async () => {
        if (hasAppetiteLoss === null) {
            Alert.alert('Eksik Bilgi', 'Lütfen iştahsızlık durumunuzu seçiniz.');
            return;
        }

        if (!user) return;

        setLoading(true);
        try {
            await firestore()
                .collection('users')
                .doc(user.uid)
                .collection('daily_logs')
                .add({
                    painLevel,
                    fatigueLevel,
                    hasAppetiteLoss,
                    date: firestore.FieldValue.serverTimestamp()
                });

            Alert.alert(
                'Başarılı',
                'Verileriniz başarıyla kaydedildi.',
                [{
                    text: 'Tamam',
                    onPress: () => {
                        setPainLevel(0);
                        setFatigueLevel(0);
                        setHasAppetiteLoss(null);
                    }
                }]
            );
        } catch (error) {
            console.error('Günlük kaydetme hatası: ', error);
            Alert.alert('Hata', 'Verileriniz kaydedilemedi. Lütfen tekrar deneyin.');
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
                <Text style={styles.headerTitle}>Günlüğüm</Text>
                <View style={{ width: 28 }} />
            </View>

            {fetching ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContainer}>

                    <CustomCard style={styles.card}>
                        <Text style={styles.questionTitle}>1. Bugün ağrı seviyeniz nasıl?</Text>
                        <Text style={styles.helperText}>(0: Hiç ağrım yok, 10: Çok şiddetli ağrım var)</Text>
                        <SliderComponent
                            label="Ağrı Seviyesi"
                            value={painLevel}
                            onValueChange={setPainLevel}
                        />
                    </CustomCard>

                    <CustomCard style={styles.card}>
                        <Text style={styles.questionTitle}>2. Bugün kendinizi ne kadar yorgun hissediyorsunuz?</Text>
                        <Text style={styles.helperText}>(0: Hiç yorgun değilim, 10: Aşırı yorgunum)</Text>
                        <SliderComponent
                            label="Yorgunluk Seviyesi"
                            value={fatigueLevel}
                            onValueChange={setFatigueLevel}
                        />
                    </CustomCard>

                    <CustomCard style={styles.card}>
                        <Text style={styles.questionTitle}>3. Bugün iştahsızlık yaşadınız mı?</Text>
                        <View style={styles.radioContainer}>
                            <TouchableOpacity
                                style={[
                                    styles.radioBtn,
                                    hasAppetiteLoss === true && styles.radioBtnSelected
                                ]}
                                onPress={() => setHasAppetiteLoss(true)}
                            >
                                <Text style={[
                                    styles.radioText,
                                    hasAppetiteLoss === true && styles.radioTextSelected
                                ]}>Evet</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.radioBtn,
                                    hasAppetiteLoss === false && styles.radioBtnSelected
                                ]}
                                onPress={() => setHasAppetiteLoss(false)}
                            >
                                <Text style={[
                                    styles.radioText,
                                    hasAppetiteLoss === false && styles.radioTextSelected
                                ]}>Hayır</Text>
                            </TouchableOpacity>
                        </View>
                    </CustomCard>

                    <CustomButton
                        title={loading ? "Gönderiliyor..." : "Verilerimi Gönder"}
                        onPress={handleSave}
                        style={[styles.submitBtn, loading && styles.disabledBtn]}
                        disabled={loading}
                    />

                </ScrollView>
            )}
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
    scrollContainer: {
        paddingVertical: 15,
    },
    card: {
        paddingVertical: 20,
    },
    questionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 5,
    },
    helperText: {
        fontSize: 12,
        color: '#888',
        marginBottom: 10,
    },
    radioContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 15,
    },
    radioBtn: {
        borderWidth: 1,
        borderColor: '#e0e0e0',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 8,
        backgroundColor: '#fafafa',
    },
    radioBtnSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    radioText: {
        fontSize: 16,
        color: colors.text,
    },
    radioTextSelected: {
        color: colors.background,
        fontWeight: 'bold',
    },
    submitBtn: {
        marginVertical: 20,
    },
    disabledBtn: {
        opacity: 0.7,
    }
});

export default DiaryFormScreen;
