import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import firestore from '@react-native-firebase/firestore';
import CustomButton from '../../components/CustomButton';
import CustomCard from '../../components/CustomCard';
import { colors } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';

const AppReviewScreen = ({ navigation }) => {
    const { user } = useContext(AuthContext);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const handleSave = async () => {
        if (rating === 0) {
            Alert.alert('Uyarı', 'Lütfen 1 ile 5 arasında bir yıldız seçiniz.');
            return;
        }

        if (!user) return;

        try {
            await firestore().collection('app_reviews').add({
                userId: user.uid,
                rating,
                comment,
                date: firestore.FieldValue.serverTimestamp()
            });

            Alert.alert(
                'Teşekkürler!',
                'Değerlendirmeniz başarıyla kaydedilmiştir.',
                [{ text: 'Tamam', onPress: () => navigation.goBack() }]
            );
        } catch (error) {
            console.error('Değerlendirme gönderme hatası: ', error);
            Alert.alert('Hata', 'Değerlendirmeniz gönderilemedi. Lütfen tekrar deneyin.');
        }
    };

    const renderStars = () => {
        let stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <TouchableOpacity key={i} onPress={() => setRating(i)}>
                    <Icon
                        name={i <= rating ? "star" : "star-outline"}
                        size={45}
                        color="#FFD700"
                        style={styles.starIcon}
                    />
                </TouchableOpacity>
            );
        }
        return <View style={styles.starsContainer}>{stars}</View>;
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={28} color={colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Uygulamayı Değerlendir</Text>
                <View style={{ width: 28 }} />
            </View>

            <View style={styles.content}>
                <CustomCard style={styles.card}>
                    <Text style={styles.title}>Deneyiminiz Nasıldı?</Text>
                    <Text style={styles.subtitle}>
                        Multipl Miyelom Takip uygulamasını kullanırken yaşadığınız deneyimi 5 yıldız üzerinden değerlendirin.
                    </Text>

                    {renderStars()}

                    <Text style={styles.label}>Yorum ve Görüşleriniz (Opsiyonel)</Text>
                    <TextInput
                        style={styles.textArea}
                        placeholder="Uygulamamız hakkında ne düşünüyorsunuz?"
                        value={comment}
                        onChangeText={setComment}
                        multiline
                        numberOfLines={5}
                        textAlignVertical="top"
                    />

                    <CustomButton
                        title="Değerlendirmeyi Gönder"
                        onPress={handleSave}
                        style={styles.submitBtn}
                    />
                </CustomCard>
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
    content: {
        flex: 1,
        padding: 15,
        justifyContent: 'center',
    },
    card: {
        padding: 20,
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 14,
        color: colors.text,
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 20,
    },
    starsContainer: {
        flexDirection: 'row',
        marginBottom: 30,
        justifyContent: 'center',
    },
    starIcon: {
        marginHorizontal: 5,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.text,
        alignSelf: 'flex-start',
        marginBottom: 10,
    },
    textArea: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        padding: 15,
        backgroundColor: '#fafafa',
        fontSize: 15,
        height: 120,
        marginBottom: 20,
    },
    submitBtn: {
        width: '100%',
    }
});

export default AppReviewScreen;
