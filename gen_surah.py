import codecs

TARGET = r'e:\ProphetsStories\app\surah\[id].tsx'

content = """\
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';
import axios from 'axios';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AudioManager } from '../audioManager';

const { width, height } = Dimensions.get('window');
const TOTAL_SURAH_COUNT = 114;
let globalCurrentSheikh = {
  id: 'afs',
  name: '\u0645\u0634\u0627\u0631\u064a \u0627\u0644\u0639\u0641\u0627\u0633\u064a',
  server: 'https://server8.mp3quran.net/afs/',
};
"""

with codecs.open(TARGET, 'w', 'utf-8') as f:
    f.write(content)

print(f"Written {len(content)} chars")
