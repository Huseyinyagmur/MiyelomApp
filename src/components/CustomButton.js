import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

const CustomButton = ({ title, onPress, style, textStyle, disabled = false }) => {
    return (
        <TouchableOpacity
            style={[styles.button, style, disabled && styles.disabled]}
            onPress={onPress}
            disabled={disabled}
            activeOpacity={0.8}
        >
            <Text style={[styles.text, textStyle]}>{title}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        backgroundColor: colors.primary,
        paddingVertical: 14,
        paddingHorizontal: 20,
        height: 55, // Match Login screen button height
        borderRadius: 14, // Match Login screen input radiuses
        alignItems: 'center',
        justifyContent: 'center',
        width: width * 0.9,
        alignSelf: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    text: {
        color: colors.background,
        fontSize: 16,
        fontWeight: 'bold',
    },
    disabled: {
        backgroundColor: '#ccc',
        elevation: 0,
    }
});

export default CustomButton;
