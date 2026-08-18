/**
 * مكون اختيار اللغة
 * يتيح للمستخدم اختيار اللغة المفضلة عند بدء التطبيق
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../i18n/index';

const { width } = Dimensions.get('window');

interface LanguageSelectorProps {
  onLanguageSelect: (language: SupportedLanguage) => void;
}

export default function LanguageSelector({ onLanguageSelect }: LanguageSelectorProps) {
  const languages: SupportedLanguage[] = ['ar', 'en', 'fr', 'ur', 'id'];

  const handleLanguageSelect = (lang: SupportedLanguage) => {
    onLanguageSelect(lang);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* الرأس */}
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🌐</Text>
          <Text style={styles.headerTitle}>اختر اللغة</Text>
          <Text style={styles.headerSubtitle}>Select Your Language</Text>
        </View>

        {/* قائمة اللغات */}
        <ScrollView
          contentContainerStyle={styles.languagesList}
          showsVerticalScrollIndicator={false}
        >
          {languages.map((lang) => {
            const langInfo = SUPPORTED_LANGUAGES[lang];
            return (
              <TouchableOpacity
                key={lang}
                style={styles.languageButton}
                onPress={() => handleLanguageSelect(lang)}
                activeOpacity={0.8}
              >
                <View style={styles.languageContent}>
                  <Text style={styles.languageFlag}>{langInfo.flag}</Text>
                  <View style={styles.languageInfo}>
                    <Text style={styles.languageName}>{langInfo.nativeName}</Text>
                    <Text style={styles.languageNameEnglish}>{langInfo.name}</Text>
                  </View>
                </View>
                <Text style={styles.arrow}>→</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* رسالة معلومات */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            يمكنك تغيير اللغة لاحقاً من الإعدادات ⚙️
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1F28',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  headerIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  languagesList: {
    paddingVertical: 10,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
  },
  languageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  languageFlag: {
    fontSize: 32,
    marginRight: 16,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  languageNameEnglish: {
    fontSize: 13,
    color: '#999',
  },
  arrow: {
    fontSize: 20,
    color: '#11998e',
    marginLeft: 8,
  },
  infoBox: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 20,
    backgroundColor: 'rgba(17, 153, 142, 0.15)',
    borderLeftWidth: 4,
    borderLeftColor: '#11998e',
    borderRadius: 8,
  },
  infoText: {
    color: '#11998e',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
});
