import React, { useContext, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { AuthContext } from '../../context/AuthContext';

const CustomLogo = () => {
    return (
        <View style={styles.logoOuterRing}>
            <View style={styles.logoInnerCircle}>
                <Icon name="arrow-up" solid size={20} color="#F1C40F" />
            </View>
        </View>
    );
};

const LoginScreen = () => {
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Hata', 'Lütfen e-posta ve şifrenizi girin.');
            return;
        }
        try {
            await login(email, password);
        } catch (error) {
            console.log("LOGIN HATASI: ", error);
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                Alert.alert('Giriş Başarısız', 'E-posta adresi veya şifre hatalı.');
            } else {
                Alert.alert('Giriş Başarısız', error.message || 'Giriş yapılamadı.');
            }
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                {/* Background Pattern Mock (Optional, you can replace with ImageBackground later) */}
                <View style={styles.headerContainer}>
                    <CustomLogo />
                    <Text style={styles.title}>Multipl Miyelom Takip</Text>
                    <Text style={styles.subtitle}>Sağlık Platformuna Hoşgeldiniz</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Hesabınıza Giriş Yapın</Text>

                    <View style={styles.inputContainer}>
                        <Icon name="envelope" solid size={18} color="#95A5A6" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="E-posta Adresi"
                            placeholderTextColor="#95A5A6"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Icon name="lock" solid size={18} color="#95A5A6" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Şifre"
                            placeholderTextColor="#95A5A6"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>

                    <TouchableOpacity style={styles.button} onPress={handleLogin} activeOpacity={0.8}>
                        <Text style={styles.buttonText}>Giriş Yap</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F5F6FA', // Light greyish background
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    // Custom Logo Styles
    logoOuterRing: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 16,
        borderColor: '#2980B9', // Blue top/right
        borderLeftColor: '#D35400', // Orange left
        borderBottomColor: '#D35400', // Orange bottom
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        marginBottom: 20,
        transform: [{ rotate: '-45deg' }], // Rotate to match the image angle
    },
    logoInnerCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFEBEE', // Soft red glow representation
        justifyContent: 'center',
        alignItems: 'center',
        transform: [{ rotate: '45deg' }], // Counter-rotate the inner icon
        shadowColor: '#E74C3C',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 5,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2C3E50',
        letterSpacing: 0.5,
    },
    subtitle: {
        fontSize: 15,
        color: '#7F8C8D',
        marginTop: 8,
    },
    card: {
        backgroundColor: '#FFFFFF',
        width: '85%',
        borderRadius: 20,
        padding: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 5,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
        textAlign: 'center',
        marginBottom: 30,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginBottom: 20,
        height: 55,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    inputIcon: {
        paddingLeft: 18,
        paddingRight: 15,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#333',
        height: '100%',
        paddingRight: 15,
    },
    button: {
        backgroundColor: '#EB9A85', // Soft peach/orange matching the image
        borderRadius: 14,
        height: 55,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default LoginScreen;
