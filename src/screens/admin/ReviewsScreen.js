import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CustomCard from '../../components/CustomCard';
import { colors } from '../../theme/colors';

import firestore from '@react-native-firebase/firestore';

const calculateAverage = (reviews) => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((prev, curr) => prev + curr.rating, 0);
    return (sum / reviews.length).toFixed(1);
};

const ReviewsScreen = ({ navigation }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = firestore()
            .collection('app_reviews')
            .orderBy('date', 'desc')
            .onSnapshot(async (snapshot) => {
                if (snapshot) {
                    const fetchedReviews = [];
                    for (const doc of snapshot.docs) {
                        const data = doc.data();

                        // İsteğe bağlı: user bilgilerini çekmek (Performans için doc.id ile de yetinilebilir)
                        let patientName = 'Kullanıcı';
                        try {
                            if (data.userId) {
                                const userDoc = await firestore().collection('users').doc(data.userId).get();
                                if (userDoc.exists && userDoc.data().name) {
                                    patientName = userDoc.data().name;
                                }
                            }
                        } catch (e) { }

                        const dateStr = data.date
                            ? new Date(data.date.toDate()).toLocaleDateString('tr-TR')
                            : 'Bilinmeyen Tarih';

                        fetchedReviews.push({
                            id: doc.id,
                            patientName,
                            rating: data.rating || 0,
                            comment: data.comment || '',
                            date: dateStr
                        });
                    }
                    setReviews(fetchedReviews);
                }
                setLoading(false);
            }, error => {
                console.error("Görüşler çekilirken hata:", error);
                setLoading(false);
            });

        return () => unsubscribe();
    }, []);

    const averageRating = calculateAverage(reviews);

    const renderStars = (rating) => {
        let stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Icon
                    key={i}
                    name={i <= rating ? "star" : "star-outline"}
                    size={20}
                    color="#FFD700"
                />
            );
        }
        return <View style={styles.starsContainer}>{stars}</View>;
    };

    const renderReview = ({ item }) => (
        <CustomCard style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
                <Text style={styles.patientName}>{item.patientName}</Text>
                <Text style={styles.dateText}>{item.date}</Text>
            </View>
            {renderStars(item.rating)}
            <Text style={styles.commentText}>{item.comment}</Text>
        </CustomCard>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={28} color={colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Hasta Görüşleri</Text>
                <View style={{ width: 28 }} />
            </View>

            <View style={styles.summaryContainer}>
                <Text style={styles.summaryTitle}>Ortalama Değerlendirme</Text>
                <View style={styles.averageScoreContainer}>
                    <Text style={styles.averageScoreText}>{averageRating}</Text>
                    <Icon name="star" size={40} color="#FFD700" />
                </View>
                <Text style={styles.totalReviewsText}>{reviews.length} değerlendirme</Text>
            </View>

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: colors.primary }}>Değerlendirmeler Yükleniyor...</Text>
                </View>
            ) : reviews.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Icon name="comment-outline" size={60} color="#ccc" />
                    <Text style={{ color: '#999', marginTop: 10 }}>Henüz değerlendirme bulunmamaktadır.</Text>
                </View>
            ) : (
                <FlatList
                    data={reviews}
                    keyExtractor={item => item.id}
                    renderItem={renderReview}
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
    summaryContainer: {
        backgroundColor: colors.primary,
        padding: 25,
        alignItems: 'center',
        justifyContent: 'center',
        margin: 15,
        borderRadius: 15,
        elevation: 4,
    },
    summaryTitle: {
        color: colors.background,
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10,
    },
    averageScoreContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    averageScoreText: {
        color: colors.background,
        fontSize: 48,
        fontWeight: 'bold',
        marginRight: 10,
    },
    totalReviewsText: {
        color: colors.background,
        fontSize: 14,
        opacity: 0.9,
        marginTop: 5,
    },
    listContainer: {
        paddingHorizontal: 15,
        paddingBottom: 20,
    },
    reviewCard: {
        marginBottom: 10,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    patientName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text,
    },
    dateText: {
        fontSize: 12,
        color: '#888',
    },
    starsContainer: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    commentText: {
        fontSize: 14,
        color: '#444',
        lineHeight: 20,
    }
});

export default ReviewsScreen;
