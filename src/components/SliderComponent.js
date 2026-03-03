import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { colors } from '../theme/colors';

const SliderComponent = ({
    label,
    value,
    onValueChange,
    minimumValue = 0,
    maximumValue = 10,
    step = 1
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.labelContainer}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.valueText}>{value}</Text>
            </View>
            <Slider
                style={styles.slider}
                minimumValue={minimumValue}
                maximumValue={maximumValue}
                step={step}
                value={value}
                onValueChange={onValueChange}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor="#d3d3d3"
                thumbTintColor={colors.primary}
            />
            <View style={styles.rangeContainer}>
                <Text style={styles.rangeText}>{minimumValue}</Text>
                <Text style={styles.rangeText}>{maximumValue}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 15,
        width: '100%',
    },
    labelContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    valueText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.primary,
    },
    slider: {
        width: '100%',
        height: 40,
    },
    rangeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
    },
    rangeText: {
        fontSize: 12,
        color: '#888',
    }
});

export default SliderComponent;
