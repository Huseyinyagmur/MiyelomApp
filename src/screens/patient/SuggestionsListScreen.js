import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, Linking } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CustomCard from '../../components/CustomCard';
import { colors } from '../../theme/colors';

import firestore from '@react-native-firebase/firestore';
import { AuthContext } from '../../context/AuthContext';

const SuggestionsListScreen = ({ navigation, route }) => {
    const isReminder = route.params?.type === 'reminder';

    const { user } = useContext(AuthContext);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // route.params'dan gelen type'ı belirliyoruz: 'info' (Bilgi) veya 'suggestion' (Öneri)
        const itemType = route.params?.type || 'suggestion';

        const unsubscribe = firestore()
            .collection('global_items')
            .where('type', '==', itemType)
            .onSnapshot(snapshot => {
                if (snapshot) {
                    const fetchedItems = snapshot.docs.map(doc => {
                        const data = doc.data();

                        // Bu kullanıcının daha önce oy verip vermediğini kontrol et
                        let userVote = null;
                        if (user && data.voters && data.voters[user.uid]) {
                            userVote = data.voters[user.uid]; // 'like' veya 'dislike'
                        }

                        // Firestore'dan gelen tarihi formatla
                        const dateStr = data.createdAt
                            ? new Date(data.createdAt.toDate()).toLocaleDateString('tr-TR')
                            : 'Bilinmeyen Tarih';

                        return {
                            id: doc.id,
                            message: data.message || '',
                            link: data.link || '',
                            date: dateStr,
                            likes: data.likes || 0,
                            dislikes: data.dislikes || 0,
                            userVote,
                            _rawDate: data.createdAt ? data.createdAt.toMillis() : 0
                        };
                    });

                    // Firebase index hatasına takılmamak için tarihe göre JS ile sıralıyoruz
                    fetchedItems.sort((a, b) => b._rawDate - a._rawDate);

                    setItems(fetchedItems);
                }
                setLoading(false);
            }, error => {
                console.error("Öğeler çekilirken hata:", error);
                setLoading(false);
            });

        return () => unsubscribe();
    }, [route.params?.type, user]);

    const handleVote = async (id, voteType) => {
        if (!user) return;

        // Optimizasyon İçin UI'ı Anında Güncelleyelim (Optimistic Update)
        const targetItem = items.find(i => i.id === id);
        if (!targetItem) return;

        let newLikes = targetItem.likes;
        let newDislikes = targetItem.dislikes;
        let finalVote = voteType;

        // Önceki oyu geri al
        if (targetItem.userVote === 'like') newLikes--;
        if (targetItem.userVote === 'dislike') newDislikes--;

        // Aynı butona tekrar bastıysa oyu tamamen sil
        if (targetItem.userVote === voteType) {
            finalVote = null; // oyu iptal et
        } else {
            // Yeni oyu işlet
            if (voteType === 'like') newLikes++;
            if (voteType === 'dislike') newDislikes++;
        }

        // Firestore'a yaz (Sunucu tarafı güvenli güncelleme)
        try {
            const docRef = firestore().collection('global_items').doc(id);

            // Increment kullanarak yarış durumlarını (race conditions) önleyelim
            const updateData = {};

            // Önceki oyların etkisini temizle
            if (targetItem.userVote === 'like') updateData.likes = firestore.FieldValue.increment(-1);
            if (targetItem.userVote === 'dislike') updateData.dislikes = firestore.FieldValue.increment(-1);

            // Yeni oyun etkisini ekle
            if (finalVote === 'like') {
                updateData.likes = updateData.likes
                    ? firestore.FieldValue.increment(updateData.likes.operand + 1) // Hem eksi hem artı birleşirse
                    : firestore.FieldValue.increment(1);
            }
            if (finalVote === 'dislike') {
                updateData.dislikes = updateData.dislikes
                    ? firestore.FieldValue.increment(updateData.dislikes.operand + 1)
                    : firestore.FieldValue.increment(1);
            }

            // Kullacının oy kaydını güncelle
            updateData[`voters.${user.uid}`] = finalVote === null ? firestore.FieldValue.delete() : finalVote;

            // Herhangi bir oy değişikliği varsa veritabanına gönder
            if (Object.keys(updateData).length > 0) {
                await docRef.update(updateData);
            }
        } catch (error) {
            console.error("Oy verilemedi:", error);
        }
    };

    const renderItem = ({ item }) => (
        <CustomCard style={styles.card}>
            <Text style={styles.date}>{item.date}</Text>
            <Text style={styles.message}>{item.message}</Text>

            {!!item.link && (
                <TouchableOpacity style={styles.linkBtn} onPress={() => Linking.openURL(item.link)}>
                    <Icon name="link-variant" size={20} color={colors.primary} />
                    <Text style={styles.linkText}>Bağlantıya Git</Text>
                </TouchableOpacity>
            )}

            {/* Sadece öneri ve bilgi paylaşım sayfalarında Like/Dislike göster */}
            {!isReminder && (
                <View style={styles.actionContainer}>
                    <TouchableOpacity
                        style={styles.voteBtn}
                        onPress={() => handleVote(item.id, 'like')}
                    >
                        <Icon
                            name={item.userVote === 'like' ? "thumb-up" : "thumb-up-outline"}
                            size={22}
                            color={item.userVote === 'like' ? colors.primary : '#666'}
                        />
                        <Text style={styles.voteText}>{item.likes}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.voteBtn, { marginLeft: 15 }]}
                        onPress={() => handleVote(item.id, 'dislike')}
                    >
                        <Icon
                            name={item.userVote === 'dislike' ? "thumb-down" : "thumb-down-outline"}
                            size={22}
                            color={item.userVote === 'dislike' ? "#d32f2f" : '#666'}
                        />
                        <Text style={styles.voteText}>{item.dislikes}</Text>
                    </TouchableOpacity>
                </View>
            )}
        </CustomCard>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={28} color={colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {isReminder ? 'Hatırlatmalar' : 'Bilgi Paylaşımı & Öneriler'}
                </Text>
                <View style={{ width: 28 }} />
            </View>

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: colors.primary }}>İçerikler Yükleniyor...</Text>
                </View>
            ) : items.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Icon name="inbox-outline" size={60} color="#ccc" />
                    <Text style={{ color: '#999', marginTop: 10 }}>Henüz içerik bulunmamaktadır.</Text>
                </View>
            ) : (
                <FlatList
                    data={items}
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
        paddingTop: 10,
        paddingBottom: 20,
    },
    card: {
        padding: 20,
    },
    date: {
        fontSize: 12,
        color: '#999',
        marginBottom: 8,
        alignSelf: 'flex-end',
    },
    message: {
        fontSize: 16,
        color: colors.text,
        lineHeight: 22,
        marginBottom: 15,
    },
    linkBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff3e0',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginBottom: 15,
    },
    linkText: {
        color: colors.primary,
        fontWeight: 'bold',
        marginLeft: 5,
    },
    actionContainer: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        paddingTop: 10,
    },
    voteBtn: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    voteText: {
        color: '#666',
        marginLeft: 5,
        fontWeight: 'bold',
        fontSize: 14,
    }
});

export default SuggestionsListScreen;
