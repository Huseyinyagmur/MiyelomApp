import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import firestore from '@react-native-firebase/firestore';
import CustomButton from '../../components/CustomButton';
import { colors } from '../../theme/colors';

const AddContentScreen = ({ navigation, route }) => {
    // contentType route parametresine göre belirlenir ('education' veya 'suggestion')
    const contentType = route?.params?.type || 'education';

    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const [content, setContent] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [link, setLink] = useState(''); // Öneriler için
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!title || !content) {
            Alert.alert('Eksik Bilgi', 'Lütfen tüm zorunlu alanları doldurun.');
            return;
        }

        setLoading(true);
        try {
            await firestore().collection('global_items').add({
                type: contentType, // 'suggestion' veya 'info' vb.
                title,
                subtitle: subtitle || '',
                message: content, // Hasta panelindeki SuggestionsListScreen 'message' bekliyor
                link: link || '',
                imageUrl: imageUrl || '',
                likes: 0,
                dislikes: 0,
                voters: {},
                createdAt: firestore.FieldValue.serverTimestamp()
            });

            Alert.alert('Başarılı', `${contentType === 'education' ? 'Eğitim makalesi' : 'İçerik'} başarıyla eklendi!`, [
                { text: 'Tamam', onPress: () => navigation.goBack() }
            ]);

            setTitle('');
            setSubtitle('');
            setContent('');
            setImageUrl('');
            setLink('');
        } catch (error) {
            console.error("İçerik ekleme hatası: ", error);
            Alert.alert('Hata', 'İçerik eklenirken bir sorun oluştu.');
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
                <Text style={styles.headerTitle}>
                    {contentType === 'education' ? 'Eğitim Makalesi Ekle' : 'Motivasyon / Öneri Ekle'}
                </Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView contentContainerStyle={styles.formContainer}>

                <Text style={styles.label}>Başlık *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="İçerik başlığını girin"
                    value={title}
                    onChangeText={setTitle}
                />

                {contentType === 'education' && (
                    <>
                        <Text style={styles.label}>Alt Başlık</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Makale alt başlığı (opsiyonel)"
                            value={subtitle}
                            onChangeText={setSubtitle}
                        />
                    </>
                )}

                {contentType === 'suggestion' && (
                    <>
                        <Text style={styles.label}>Dış Bağlantı (Link)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="https://... (opsiyonel)"
                            value={link}
                            onChangeText={setLink}
                            autoCapitalize="none"
                            keyboardType="url"
                        />
                    </>
                )}

                <Text style={styles.label}>İçerik / Mesaj *</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="İçerik detaylarını veya mesajınızı yazın..."
                    value={content}
                    onChangeText={setContent}
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                />

                {contentType === 'education' && (
                    <>
                        <Text style={styles.label}>Resim URL (Opsiyonel)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="https://resim-url.com/resim.jpg"
                            value={imageUrl}
                            onChangeText={setImageUrl}
                            autoCapitalize="none"
                            keyboardType="url"
                        />
                    </>
                )}

                <CustomButton
                    title={loading ? "Kaydediliyor..." : "Kaydet ve Yayınla"}
                    onPress={handleSave}
                    style={styles.saveBtn}
                    disabled={loading}
                />

            </ScrollView>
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
        padding: 15,
        backgroundColor: colors.background,
        margin: 15,
        borderRadius: 10,
        elevation: 2,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 5,
        marginTop: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#fafafa',
    },
    textArea: {
        height: 120,
    },
    saveBtn: {
        marginTop: 25,
        width: '100%',
    }
});

export default AddContentScreen;
