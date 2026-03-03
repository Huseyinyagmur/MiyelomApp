import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CustomCard from '../../components/CustomCard';
import { colors } from '../../theme/colors';

import firestore from '@react-native-firebase/firestore';

const PatientDataScreen = ({ navigation }) => {
    const [patientsData, setPatientsData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllPatientData = async () => {
            try {
                // 1. Tüm hastaları çek. Filtreyi JavaScript'te yapalım ki rolü yanlış yazılmış hastaları kaçırmayalım.
                const usersSnapshot = await firestore()
                    .collection('users')
                    .get();

                const combinedData = [];
                console.log(`[PatientDataScreen] Toplam Kullanıcı Sayısı: ${usersSnapshot.docs.length}`);

                // 2. Her hasta için son günlük ve beslenme verilerini çek
                for (const userDoc of usersSnapshot.docs) {
                    const userData = userDoc.data();
                    const uid = userDoc.id;

                    // Admin olanları atla. 'role' olmayanları 'hasta' varsay.
                    if (userData.role === 'admin' || userData.email === 'admin@test.com') {
                        continue;
                    }
                    const patientName = userData.name || userData.email || 'İsimsiz Hasta';

                    // Son Günlük Verisi (daily_logs)
                    let dailyLog = null;
                    const dailySnapshot = await firestore()
                        .collection('users')
                        .doc(uid)
                        .collection('daily_logs')
                        .orderBy('date', 'desc')
                        .limit(1)
                        .get();

                    if (!dailySnapshot.empty) {
                        dailyLog = dailySnapshot.docs[0].data();
                    }

                    // Son Beslenme Verisi (nutrition_logs)
                    let nutritionLog = null;
                    const nutritionSnapshot = await firestore()
                        .collection('users')
                        .doc(uid)
                        .collection('nutrition_logs')
                        .orderBy('date', 'desc')
                        .limit(1)
                        .get();

                    if (!nutritionSnapshot.empty) {
                        nutritionLog = nutritionSnapshot.docs[0].data();
                    }

                    // Eğer ikisi de yoksa hastayı listede göstermeyebiliriz veya 'Veri Yok' diyebiliriz.
                    // Şimdilik sadece en az bir verisi olan hastaları veya hepsini gösterelim.

                    // Tarih belirleme (En son girilen formun tarihi)
                    let latestDateObj = null;
                    if (dailyLog?.date) latestDateObj = dailyLog.date.toDate();
                    if (nutritionLog?.date) {
                        const nDate = nutritionLog.date.toDate();
                        if (!latestDateObj || nDate > latestDateObj) latestDateObj = nDate;
                    }

                    const dateStr = latestDateObj
                        ? new Date(latestDateObj).toLocaleDateString('tr-TR')
                        : 'Veri Girilmedi';

                    combinedData.push({
                        id: uid,
                        patientName,
                        date: dateStr,
                        painLevel: dailyLog?.painLevel ?? '-',
                        fatigueLevel: dailyLog?.fatigueLevel ?? '-',
                        lossOfAppetite: dailyLog ? (dailyLog.hasAppetiteLoss === false ? 'Hayır' : dailyLog.hasAppetiteLoss === true ? 'Evet' : '-') : '-',
                        diet: nutritionLog?.vegFruits ? `${nutritionLog.vegFruits} porsiyon sebze/meyve, ${nutritionLog.waterAmount}L su` : '-',
                        exerciseType: nutritionLog?.selectedExercises?.length > 0 ? nutritionLog.selectedExercises.join(', ') : 'Zaman girilmemiş',
                        exerciseDuration: nutritionLog?.exerciseDuration ? `${nutritionLog.exerciseDuration} dk` : '-',
                        hasAnyData: !!dailyLog || !!nutritionLog
                    });
                    console.log(`[PatientDataScreen] ${patientName} için Daily: ${!!dailyLog}, Nutrition: ${!!nutritionLog}`);
                }

                // Sadece verisi olanları gösterelim veya hepsini gösterip 'veri yok' diyebiliriz. (Şu an hepsini gösteriyor)
                setPatientsData(combinedData);
                setLoading(false);
            } catch (error) {
                console.error("Hasta verileri çekilemedi: ", error);
                setLoading(false);
            }
        };

        fetchAllPatientData();
    }, []);

    const renderItem = ({ item }) => (
        <CustomCard style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.patientName}>{item.patientName}</Text>
                <Text style={styles.dateText}>{item.date}</Text>
            </View>

            <View style={styles.dataSection}>
                <Text style={styles.sectionTitle}>Günlük Verileri</Text>
                <Text style={styles.dataText}>Ağrı Seviyesi: <Text style={styles.bold}>{item.painLevel}/10</Text></Text>
                <Text style={styles.dataText}>Yorgunluk: <Text style={styles.bold}>{item.fatigueLevel}/10</Text></Text>
                <Text style={styles.dataText}>İştahsızlık: <Text style={styles.bold}>{item.lossOfAppetite}</Text></Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.dataSection}>
                <Text style={styles.sectionTitle}>Beslenme ve Egzersiz</Text>
                <Text style={styles.dataText}>Yenilenler: <Text style={styles.bold}>{item.diet}</Text></Text>
                <Text style={styles.dataText}>Egzersiz: <Text style={styles.bold}>{item.exerciseType} ({item.exerciseDuration})</Text></Text>
            </View>
        </CustomCard>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={28} color={colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Hasta Verileri</Text>
                <View style={{ width: 28 }} />
            </View>

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: colors.primary }}>Hasta verileri yükleniyor...</Text>
                </View>
            ) : patientsData.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Icon name="database-off" size={60} color="#ccc" />
                    <Text style={{ color: '#999', marginTop: 10 }}>Sistemde kayıtlı hasta bulunamadı.</Text>
                </View>
            ) : (
                <FlatList
                    data={patientsData}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                />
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
    listContainer: {
        paddingBottom: 20,
        paddingTop: 10,
    },
    card: {
        borderLeftWidth: 5,
        borderLeftColor: colors.primary,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    patientName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.primary,
    },
    dateText: {
        fontSize: 14,
        color: '#666',
    },
    dataSection: {
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#444',
        marginBottom: 5,
        textDecorationLine: 'underline',
    },
    dataText: {
        fontSize: 14,
        color: colors.text,
        marginBottom: 3,
    },
    bold: {
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#e0e0e0',
        marginVertical: 10,
    }
});

export default PatientDataScreen;
