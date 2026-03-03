import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import firestore from '@react-native-firebase/firestore';
import CustomButton from '../../components/CustomButton';
import CustomCard from '../../components/CustomCard';
import { colors } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';

const EXERCISE_TYPES = ['Yürüyüş', 'Yüzme', 'Hafif Egzersiz', 'Yoga', 'Diğer'];

const DietExerciseFormScreen = ({ navigation }) => {
    const { user } = useContext(AuthContext);
    const [vegFruits, setVegFruits] = useState('');
    const [waterAmount, setWaterAmount] = useState('');
    const [exerciseDuration, setExerciseDuration] = useState('');
    const [selectedExercises, setSelectedExercises] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    // Uygulama açıldığında veritabanındaki en son veriyi çek
    useEffect(() => {
        if (!user) return;

        const unsubscribe = firestore()
            .collection('users')
            .doc(user.uid)
            .collection('nutrition_logs')
            .orderBy('date', 'desc')
            .limit(1)
            .onSnapshot((snapshot) => {
                if (snapshot && !snapshot.empty) {
                    const latestData = snapshot.docs[0].data();
                    setVegFruits(latestData.vegFruits || '');
                    setWaterAmount(latestData.waterAmount || '');
                    setExerciseDuration(latestData.exerciseDuration || '');
                    setSelectedExercises(latestData.selectedExercises || []);
                }
                setFetching(false);
            }, (error) => {
                console.error('Önceki beslenme verileri çekilirken hata:', error);
                setFetching(false);
            });

        return () => unsubscribe();
    }, [user]);

    const toggleExercise = (type) => {
        if (selectedExercises.includes(type)) {
            setSelectedExercises(selectedExercises.filter(item => item !== type));
        } else {
            setSelectedExercises([...selectedExercises, type]);
        }
    };

    const handleSave = async () => {
        if (!vegFruits) {
            Alert.alert('Eksik Bilgi', 'Günlük meyve sebze tüketimi bilgisini giriniz.');
            return;
        }

        if (!user) return;

        setLoading(true);
        try {
            await firestore()
                .collection('users')
                .doc(user.uid)
                .collection('nutrition_logs')
                .add({
                    vegFruits,
                    waterAmount,
                    exerciseDuration,
                    selectedExercises,
                    date: firestore.FieldValue.serverTimestamp()
                });

            Alert.alert(
                'Başarılı',
                'Verileriniz başarıyla kaydedildi.',
                [{
                    text: 'Tamam',
                    onPress: () => {
                        // Stateleri sıfırla
                        setVegFruits('');
                        setWaterAmount('');
                        setExerciseDuration('');
                        setSelectedExercises([]);
                    }
                }]
            );
        } catch (error) {
            console.error('Kaydetme hatası: ', error);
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
                <Text style={styles.headerTitle}>Beslenme & Egzersiz</Text>
                <View style={{ width: 28 }} />
            </View>

            {fetching ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContainer}>

                    <CustomCard>
                        <Text style={styles.sectionTitle}>Beslenme Bilgileriniz</Text>

                        <Text style={styles.label}>Bugün kaç porsiyon taze sebze/meyve tükettiniz?</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Kaşık, gram veya porsiyon olarak..."
                            value={vegFruits}
                            onChangeText={setVegFruits}
                        />

                        <Text style={styles.label}>Ne kadar su içtiniz? (Bardak veya Litre)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Örn: 2 Litre veya 8 Bardak"
                            value={waterAmount}
                            onChangeText={setWaterAmount}
                        />
                    </CustomCard>

                    <CustomCard>
                        <Text style={styles.sectionTitle}>Egzersiz Bilgileriniz</Text>

                        <Text style={styles.label}>Toplam egzersiz süreniz (Dakika)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Örn: 30"
                            keyboardType="numeric"
                            value={exerciseDuration}
                            onChangeText={setExerciseDuration}
                        />

                        <Text style={styles.label}>Hangi egzersizleri yaptınız? (Birden fazla seçilebilir)</Text>
                        <View style={styles.checkboxContainer}>
                            {EXERCISE_TYPES.map((type, index) => {
                                const isSelected = selectedExercises.includes(type);
                                return (
                                    <TouchableOpacity
                                        key={index}
                                        style={[styles.checkbox, isSelected && styles.checkboxSelected]}
                                        onPress={() => toggleExercise(type)}
                                    >
                                        <Icon
                                            name={isSelected ? "check-circle" : "checkbox-blank-circle-outline"}
                                            size={24}
                                            color={isSelected ? colors.background : colors.primary}
                                        />
                                        <Text style={[styles.checkboxText, isSelected && styles.checkboxTextSelected]}>
                                            {type}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </CustomCard>

                    <CustomButton
                        title={loading ? "Kaydediliyor..." : "Verilerimi Kaydet"}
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
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        paddingBottom: 5,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8,
        marginTop: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        padding: 12,
        backgroundColor: '#fafafa',
        fontSize: 15,
    },
    checkboxContainer: {
        marginTop: 10,
    },
    checkbox: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 15,
        backgroundColor: '#f5f5f5',
        marginBottom: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    checkboxSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    checkboxText: {
        fontSize: 16,
        marginLeft: 10,
        color: colors.text,
    },
    checkboxTextSelected: {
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

export default DietExerciseFormScreen;
