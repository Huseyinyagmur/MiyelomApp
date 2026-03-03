import React, { createContext, useState, useEffect } from 'react';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const subscriber = auth().onAuthStateChanged(async (currentUser) => {
            if (currentUser) {
                try {
                    const expectedRole = currentUser.email === 'admin@test.com' ? 'admin' : 'hasta';
                    setUser(currentUser);

                    const userDocRef = firestore().collection('users').doc(currentUser.uid);
                    // 5 Saniyelik Zaman Aşımı Koruması (Firestore get() offline iken asılı kalmasın diye)
                    const userDoc = await Promise.race([
                        userDocRef.get(),
                        new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 5000))
                    ]);

                    if (!userDoc.exists) {
                        const newUser = {
                            email: currentUser.email,
                            role: expectedRole,
                            name: '',
                            lastLogin: firestore.FieldValue.serverTimestamp()
                        };
                        setUserData(newUser);
                        setUserRole(expectedRole);
                        // Arka planda kaydet (UI'ı bloklamamak için await sildik)
                        userDocRef.set(newUser).catch(err => console.log('Firestore Set Error:', err));
                    } else {
                        const existingData = userDoc.data();
                        const retrievedRole = existingData?.role || expectedRole;

                        if (existingData?.role !== expectedRole && currentUser.email === 'admin@test.com') { // Admin fallback guarantee
                            setUserData({ ...existingData, role: expectedRole });
                            setUserRole(expectedRole);
                            // Arka planda güncelle
                            userDocRef.update({
                                role: expectedRole,
                                lastLogin: firestore.FieldValue.serverTimestamp()
                            }).catch(err => console.log('Firestore Update Error:', err));
                        } else {
                            setUserData({ ...existingData, role: retrievedRole });
                            setUserRole(retrievedRole);
                            // Arka planda güncelle
                            userDocRef.update({
                                lastLogin: firestore.FieldValue.serverTimestamp()
                            }).catch(err => console.log('Firestore Update Error:', err));
                        }
                    }
                } catch (error) {
                    console.log("Auth Hatası: ", error);
                    // Güvenlik Ağı (Fallback) - Çevrimdışı isek veya hata varsa hasta rolüyle başlat
                    const expectedRole = currentUser.email === 'admin@test.com' ? 'admin' : 'hasta';
                    setUserRole(expectedRole);
                    setUserData(null);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setUser(null);
                setUserRole(null);
                setUserData(null);
                setIsLoading(false);
            }
        });

        return subscriber;
    }, []);

    const login = async (email, password) => {
        try {
            setIsLoading(true);
            const userCredential = await auth().signInWithEmailAndPassword(email, password);
            const loggedInUser = userCredential.user;

            setUser(loggedInUser);

            const userDocRef = firestore().collection('users').doc(loggedInUser.uid);
            // Zaman aşımı koruması
            const userDoc = await Promise.race([
                userDocRef.get(),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 5000))
            ]);

            const expectedRole = loggedInUser.email === 'admin@test.com' ? 'admin' : 'hasta';

            if (!userDoc.exists) {
                const newUser = {
                    email: loggedInUser.email,
                    role: expectedRole,
                    name: '',
                    lastLogin: firestore.FieldValue.serverTimestamp()
                };
                setUserData(newUser);
                setUserRole(expectedRole);
                userDocRef.set(newUser).catch(err => console.log('Firestore Set Error:', err));
            } else {
                const existingData = userDoc.data();
                const retrievedRole = existingData?.role && ['admin', 'hasta'].includes(existingData.role)
                    ? existingData.role
                    : expectedRole;

                if (existingData?.role !== expectedRole && loggedInUser.email === 'admin@test.com') { // Admin fallback guarantee
                    setUserData({ ...existingData, role: expectedRole });
                    setUserRole(expectedRole);
                    userDocRef.update({
                        role: expectedRole,
                        lastLogin: firestore.FieldValue.serverTimestamp()
                    }).catch(err => console.log('Firestore Update Error:', err));
                } else {
                    setUserData({ ...existingData, role: retrievedRole });
                    setUserRole(retrievedRole);
                    userDocRef.update({
                        lastLogin: firestore.FieldValue.serverTimestamp()
                    }).catch(err => console.log('Firestore Update Error:', err));
                }
            }
        } catch (error) {
            console.log("Auth Hatası: ", error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        try {
            setIsLoading(true);
            await auth().signOut();
        } catch (error) {
            console.error('Çıkış yaparken hata: ', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ login, logout, user, userRole, userData, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};
