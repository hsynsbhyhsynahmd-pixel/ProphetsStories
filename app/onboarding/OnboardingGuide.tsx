/**
 * الدليل التفاعلي للتطبيق
 * يعرض خطوات بسيطة وسهلة لفهم مميزات التطبيق
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Platform,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLanguage } from '../i18n/useLanguage';

const { width, height } = Dimensions.get('window');

interface OnboardingStep {
  icon: string;
  title: string;
  titleKey: string;
  descriptionKey: string;
  color: string;
}

export default function OnboardingGuide({ onFinish }: { onFinish: () => void }) {
  const { t, isRTL } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);

  /**
   * خطوات الدليل التفاعلي
   */
  const steps: OnboardingStep[] = [
    {
      icon: '👋',
      title: t('guide_welcome'),
      titleKey: 'guide_welcome',
      descriptionKey: 'guide_welcome_desc',
      color: '#11998e',
    },
    {
      icon: '📖',
      title: t('quran'),
      titleKey: 'quran',
      descriptionKey: 'guide_step1',
      color: '#14b8a6',
    },
    {
      icon: '🎧',
      title: t('guide_welcome'),
      titleKey: 'guide_welcome',
      descriptionKey: 'guide_step2',
      color: '#0891b2',
    },
    {
      icon: '🕌',
      title: t('prayer_times'),
      titleKey: 'prayer_times',
      descriptionKey: 'guide_step3',
      color: '#0d9488',
    },
    {
      icon: '📿',
      title: t('adhkar'),
      titleKey: 'adhkar',
      descriptionKey: 'guide_step4',
      color: '#10b981',
    },
    {
      icon: '📚',
      title: t('tutorials'),
      titleKey: 'tutorials',
      descriptionKey: 'guide_step5',
      color: '#059669',
    },
  ];

  /**
   * الانتقال للخطوة التالية
   */
  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      await completeOnboarding();
    }
  };

  /**
   * تخطي الدليل
   */
  const handleSkip = async () => {
    await completeOnboarding();
  };

  /**
   * إكمال الدليل وحفظ الحالة
   */
  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem('onboarding_completed', 'true');
      onFinish();
    } catch (e) {
      console.error('خطأ في حفظ حالة الدليل:', e);
      onFinish();
    }
  };

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#1A1F28' }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* شريط التقدم */}
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${progress}%`,
                backgroundColor: step.color,
              },
            ]}
          />
        </View>

        {/* عداد الخطوات */}
        <Text style={styles.stepCounter}>
          {currentStep + 1} / {steps.length}
        </Text>

        {/* الأيقونة */}
        <View style={[styles.iconContainer, { backgroundColor: `${step.color}20` }]}>
          <Text style={styles.icon}>{step.icon}</Text>
        </View>

        {/* العنوان */}
        <Text style={[styles.title, { color: step.color }]}>
          {step.title}
        </Text>

        {/* الوصف */}
        <Text style={[styles.description, { textAlign: isRTL ? 'right' : 'left' }]}>
          {t(step.descriptionKey)}
        </Text>

        {/* مؤشرات النقاط */}
        <View style={[styles.dotsContainer, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {steps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor: index === currentStep ? step.color : '#444',
                  width: index === currentStep ? 32 : 12,
                },
              ]}
            />
          ))}
        </View>
      </ScrollView>

      {/* أزرار التحكم */}
      <View style={[styles.buttonContainer, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <TouchableOpacity
          onPress={handleSkip}
          style={[styles.skipButton, { marginRight: isRTL ? 10 : 0, marginLeft: isRTL ? 0 : 10 }]}
        >
          <Text style={styles.skipButtonText}>{t('skip')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleNext}
          style={[
            styles.nextButton,
            {
              backgroundColor: step.color,
              marginLeft: isRTL ? 10 : 0,
              marginRight: isRTL ? 0 : 10,
            },
          ]}
        >
          <Text style={styles.nextButtonText}>
            {isLastStep ? t('finish') : t('next')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1F28',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBarContainer: {
    width: '100%',
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 24,
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  stepCounter: {
    color: '#999',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 32,
    textAlign: 'center',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  icon: {
    fontSize: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#CCC',
    lineHeight: 24,
    marginBottom: 48,
    textAlign: 'center',
  },
  dotsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 40,
  },
  dot: {
    height: 12,
    borderRadius: 6,
    transition: 'all 0.3s ease',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    gap: 12,
  },
  skipButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#2A3138',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
