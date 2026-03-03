import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, Modal, ScrollView, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import CustomCard from '../../components/CustomCard';
import CustomButton from '../../components/CustomButton';
import { AuthContext } from '../../context/AuthContext';
import { colors } from '../../theme/colors';

const mockEducations = [
    {
        id: '1',
        title: 'Multipl Miyelom Nedir?',
        subtitle: 'Temel Hastalık Bilgileri',
        content: 'Multipl miyelom, plazma hücreleri adı verilen bir tür beyaz kan hücresinde başlayan bir kanser türüdür. Normal plazma hücreleri, bağışıklık sisteminin bir parçası olarak enfeksiyonlarla savaşan antikorlar (immunoglobulinler) üretir. Miyelomda ise anormal plazma hücreleri kemik iliğinde kontrolsüz çoğalır ve sağlıklı kan hücrelerinin yapımını engeller. Ayrıca, kemiklere zarar verebilecek ve böbrekleri etkileyebilecek anormal proteinler (M-proteini) üretirler. Yaygın belirtiler arasında kemik ağrısı, yorgunluk, sık enfeksiyonlar ve böbrek problemleri yer alır.',
    },
    {
        id: '2',
        title: 'Tedavi Sürecinde Beslenme',
        subtitle: 'Nelere Dikkat Edilmeli?',
        content: 'Tedavi sürecinde sağlıklı beslenmek hayati önem taşır. Bağışıklık sisteminiz zayıflayabileceğinden gıda hijyenine ekstra dikkat etmelisiniz. Çiğ sebze ve meyveleri çok iyi yıkamalı veya pişmiş tercih etmelisiniz. Protein alımınızı yüksek tutmak (örneğin iyi pişmiş yumurta, yoğurt, et) doku onarımını destekler. Yeterli sıvı alımı böbreklerinizi korur ve M-proteinlerinin atılmasına yardımcı olur. Günde en az 2-2.5 litre su içmeye gayret edin. İşlenmiş gıdalardan, aşırı tuzdan ve şekerden uzak durun.',
    },
    {
        id: '3',
        title: 'Egzersiz ve Yorgunluk Yönetimi',
        subtitle: 'Enerjinizi Koruyun',
        content: 'Kronik yorgunluk miyelom hastalarında en sık görülen şikayetlerden biridir. Hafif düzeyde egzersiz yapmak enerji seviyelerinizi artırabilir. Ancak kemik hasarı riski (osteolitik lezyonlar) nedeniyle ağır kaldırmaktan ve ani ters hareketlerden kaçınmalısınız. Günlük ritminize uygun hafif yürüyüşler veya modifiye yoga egzersizleri hem fiziksel hem de psikolojik olarak rahatlamanızı sağlar. Vücudunuzu dinlemeyi öğrenin; yorgun hissettiğinizde dinlenmekten çekinmeyin.',
    },
    {
        id: '4',
        title: 'Psikolojik Destek ve Başa Çıkma',
        subtitle: 'Zihinsel Sağlığınızın Önemi',
        content: 'Kanser teşhisi ve uzun tedavi süreçleri kaygı, stres ve depresyona yol açabilir. Unutmayın ki yalnız değilsiniz. Endişelerinizi doktorunuzla, ailenizle veya bir psikologla paylaşmak yükünüzü hafifletir. Stres yönetimi teknikleri (meditasyon, derin nefes egzersizleri) denemek yararlı olabilir. Benzer süreçlerden geçen hastalarla iletişim kurabileceğiniz destek gruplarına katılmak, moral bulmanız ve tecrübe paylaşımı konusunda inanılmaz derecede motive edicidir.',
    },
    {
        id: '5',
        title: 'Kemoterapi Yan Etkileriyle Başa Çıkmak',
        subtitle: 'Pratik Çözümler',
        content: 'Kemoterapi ve hedefli ilaç tedavileri bazı yan etkilere yol açabilir. Mide bulantısı için doktorunuzun önerdiği ilaçları düzenli kullanın; küçük, sık ve kuru porsiyonlar halinde yemek yemek de mideyi rahatlatabilir. İshal veya kabızlık durumlarında lifli gıda tüketiminizi doktor tavsiyesine göre ayarlayın. Periferik nöropati (el ve ayaklarda karıncalanma/uyuşma) hissederseniz bunu hemen doktorunuza bildirin; zira ilaç dozlarında ayarlama yapılması gerekebilir.',
    },
    {
        id: '6',
        title: 'Kök Hücre Nakli Süreci',
        subtitle: 'Hazırlık ve İyileşme',
        content: 'Otolog kök hücre nakli, birçok miyelom hastası için standart tedavi protokollerinden biridir. Süreç, hastanın kendi sağlıklı kök hücrelerinin toplanıp dondurulmasıyla başlar. Ardından yüksek doz kemoterapi uygulanır ve daha sonra dondurulmuş hücreler hastaya geri verilir. Nakil sonrası iyileşme haftalar alabilir. Bu dönemde bağışıklık sistemi sıfırlandığı için enfeksiyonlara karşı çok sıkı önlemler alınması gerekir (örn: maske takmak, kalabalıktan kaçınmak, katı hijyen kuralları). Sabırlı olmalısınız.',
    }
];

const PatientEducationScreen = ({ navigation }) => {
    const { user } = useContext(AuthContext);
    const [completedTrainings, setCompletedTrainings] = useState([]);
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) return;

        const unsubscribe = firestore()
            .collection('users')
            .doc(user.uid)
            .collection('completed_trainings')
            .onSnapshot((snapshot) => {
                if (snapshot) {
                    const completedIds = snapshot.docs.map(doc => doc.id);
                    setCompletedTrainings(completedIds);
                }
                setLoading(false);
            }, (error) => {
                console.error("Eğitimler çekilirken hata:", error);
                setLoading(false);
            });

        return () => unsubscribe();
    }, [user]);

    const markAsRead = async () => {
        if (!selectedArticle || !user) return;

        // Zaten okunduysa Modal'ı kapatıp çık
        if (completedTrainings.includes(selectedArticle.id)) {
            setSelectedArticle(null);
            return;
        }

        setSaving(true);
        try {
            await firestore()
                .collection('users')
                .doc(user.uid)
                .collection('completed_trainings')
                .doc(selectedArticle.id)
                .set({
                    completedAt: firestore.FieldValue.serverTimestamp()
                });

            // Başarılı olduğunda Modal'ı kapat
            setSelectedArticle(null);
        } catch (error) {
            console.error("Okundu olarak işaretlenemedi:", error);
        } finally {
            setSaving(false);
        }
    };

    const renderItem = ({ item }) => {
        const isRead = completedTrainings.includes(item.id);

        return (
            <CustomCard style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>{item.title}</Text>
                        {item.subtitle ? <Text style={styles.subtitle}>{item.subtitle}</Text> : null}
                    </View>
                    <Icon
                        name={isRead ? "check-circle" : "book-open-outline"}
                        size={28}
                        color={isRead ? "#4CAF50" : "#ccc"}
                    />
                </View>

                <Text style={styles.previewContent} numberOfLines={2}>
                    {item.content}
                </Text>

                <TouchableOpacity
                    style={styles.readMoreBtn}
                    onPress={() => setSelectedArticle(item)}
                >
                    <Text style={styles.readMoreText}>Devamını Oku</Text>
                    <Icon name="chevron-right" size={20} color={colors.primary} />
                </TouchableOpacity>
            </CustomCard>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={28} color={colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Eğitimlerim</Text>
                <View style={{ width: 28 }} />
            </View>

            {loading ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={mockEducations}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Eğitim Detay Modalı */}
            <Modal
                visible={selectedArticle !== null}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setSelectedArticle(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{selectedArticle?.title}</Text>
                            <TouchableOpacity onPress={() => setSelectedArticle(null)} style={styles.closeBtn}>
                                <Icon name="close" size={24} color="#555" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalScroll}>
                            <Text style={styles.modalSubtitle}>{selectedArticle?.subtitle}</Text>
                            <Text style={styles.modalBodyText}>{selectedArticle?.content}</Text>
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <CustomButton
                                title={
                                    completedTrainings.includes(selectedArticle?.id)
                                        ? "Daha Önce Okudunuz"
                                        : saving
                                            ? "Kaydediliyor..."
                                            : "Okudum"
                                }
                                onPress={markAsRead}
                                disabled={saving || completedTrainings.includes(selectedArticle?.id)}
                                style={[
                                    styles.readConfirmBtn,
                                    completedTrainings.includes(selectedArticle?.id) && styles.alreadyReadBtn
                                ]}
                            />
                        </View>
                    </View>
                </View>
            </Modal>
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
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContainer: {
        paddingBottom: 20,
        paddingTop: 10,
    },
    card: {
        marginBottom: 10,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    titleContainer: {
        flex: 1,
        paddingRight: 10,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.primary,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    previewContent: {
        fontSize: 14,
        color: '#555',
        lineHeight: 20,
        marginBottom: 15,
    },
    readMoreBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-end',
        paddingVertical: 5,
        paddingHorizontal: 10,
        backgroundColor: '#f5f5f5',
        borderRadius: 20,
    },
    readMoreText: {
        color: colors.primary,
        fontWeight: 'bold',
        marginRight: 5,
        fontSize: 13,
    },

    // Modal Stilleri
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        height: '80%', // Ekranın %80'ini kaplar
        padding: 20,
        elevation: 10,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 15,
    },
    modalTitle: {
        flex: 1,
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.primary,
        marginRight: 15,
    },
    closeBtn: {
        padding: 5,
        backgroundColor: '#eee',
        borderRadius: 20,
    },
    modalScroll: {
        flex: 1,
    },
    modalSubtitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#666',
        marginBottom: 15,
    },
    modalBodyText: {
        fontSize: 16,
        color: '#333',
        lineHeight: 26,
        textAlign: 'justify',
    },
    modalFooter: {
        marginTop: 20,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    readConfirmBtn: {
        borderRadius: 15,
        paddingVertical: 14,
    },
    alreadyReadBtn: {
        backgroundColor: '#4CAF50', // Yeşil
    }
});

export default PatientEducationScreen;
