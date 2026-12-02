import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const Stepper = ({ steps, currentStep, progressAnim, onStepPress }) => {
  return (
    <View style={styles.stepperContainer}>
      <View style={styles.stepperTrack}>
        <Animated.View 
          style={[
            styles.stepperProgress, 
            { 
              width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%']
              })
            }
          ]} 
        />
      </View>
      <View style={styles.stepperSteps}>
        {steps.map((step, index) => (
          <TouchableOpacity
            key={step.key}
            style={styles.stepItem}
            onPress={() => onStepPress(index)}
          >
            <View style={[
              styles.stepCircle,
              currentStep >= index && styles.stepCircleActive
            ]}>
              <Ionicons 
                name={step.icon} 
                size={18} 
                color={currentStep >= index ? '#fff' : '#ccc'} 
              />
            </View>
            <Text style={[
              styles.stepLabel,
              currentStep >= index && styles.stepLabelActive
            ]}>
              {step.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  stepperContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  stepperTrack: {
    height: 4,
    backgroundColor: '#eee',
    borderRadius: 2,
    marginBottom: 16,
  },
  stepperProgress: {
    height: '100%',
    backgroundColor: '#4376ab',
    borderRadius: 2,
  },
  stepperSteps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
  },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  stepCircleActive: {
    backgroundColor: '#4376ab',
  },
  stepLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
  },
  stepLabelActive: {
    color: '#4376ab',
  },
});

export default Stepper;