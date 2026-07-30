import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const KAABA_COORDS = { latitude: 21.4225, longitude: 39.8262 };

export default function QiblaScreen() {
  const [heading, setHeading] = useState(0); // تم تعريفه لحل إيرور magnetometer
  const [qiblaBearing, setQiblaBearing] = useState(0);
  const [location, setLocation] = useState<any>(null);
  const [isAligned, setIsAligned] = useState(false);
  
  const soundObject = useRef(new Audio.Sound());
  const [isSoundLoaded, setIsSoundLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      let loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.BestForNavigation });
      setLocation(loc.coords);
      setQiblaBearing(calculateBearing(loc.coords.latitude, loc.coords.longitude));

      // تحميل صوت الصفارة بأمان
      try {
        const check = await soundObject.current.loadAsync(
          { uri: 'https://www.soundjay.com/buttons/beep-07a.mp3' },
          { shouldPlay: false }
        );
        if (check.isLoaded) setIsSoundLoaded(true);
      } catch (e) { console.log("Buffering sound..."); }

      // متابعة البوصلة
      await Location.watchHeadingAsync((data) => {
        setHeading(data.trueHeading);
      });
    })();
    return () => { soundObject.current.unloadAsync(); };
  }, []);

  const calculateBearing = (lat: number, lon: number) => {
    const φ1 = lat * Math.PI / 180;
    const φ2 = KAABA_COORDS.latitude * Math.PI / 180;
    const Δλ = (KAABA_COORDS.longitude - lon) * Math.PI / 180;
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  };

  const qiblaAngle = (qiblaBearing - heading + 360) % 360;
  const aligned = Math.abs(qiblaAngle < 180 ? qiblaAngle : qiblaAngle - 360) < 3;

  useEffect(() => {
    if (aligned && !isAligned) {
      setIsAligned(true);
      if (isSoundLoaded) soundObject.current.replayAsync().catch(() => {});
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (!aligned) {
      setIsAligned(false);
    }
  }, [aligned, isSoundLoaded]);

  if (!location) return <View style={styles.loading}><Text>جاري تحديد القبلة...</Text></View>;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#F9FBFC', '#E0F2F1']} style={styles.full}>
        <SafeAreaView style={styles.safe}>
          {/* زرار الرجوع */}
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-forward" size={28} color="#1A237E" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.title}>القبلة المشرفة</Text>
          
          <View style={[styles.compassCard, isAligned && styles.activeCard]}>
             <View style={[styles.needle, { transform: [{ rotate: `${qiblaAngle}deg` }] }]}>
                <View style={styles.kaabaFrame}>
                   <Image source={require('../assets/images/kaaba_photo.jpeg')} style={styles.img} />
                </View>
                <View style={[styles.line, isAligned && {backgroundColor: '#FFD700'}]} />
             </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.degreeText}>{Math.round(heading)}°</Text>
            <Text style={styles.statusText}>{isAligned ? "أنت تجاه القبلة الآن ✅" : "وجه الهاتف للكعبة"}</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  full: { flex: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  safe: { flex: 1, justifyContent: 'space-around' },
  
  // زرار الرجوع
  headerRow: { width: '100%', paddingHorizontal: 20, paddingTop: 10, alignItems: 'flex-end' },
  backBtn: { backgroundColor: 'rgba(255, 255, 255, 0.8)', padding: 10, borderRadius: 15, elevation: 3 },
  
  title: { fontSize: 28, fontWeight: 'bold', color: '#1A237E' },
  compassCard: { width: width * 0.85, height: width * 0.85, borderRadius: width, backgroundColor: '#FFF', elevation: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 8, borderColor: '#ECEFF1' },
  activeCard: { borderColor: '#A5D6A7' },
  needle: { alignItems: 'center' },
  kaabaFrame: { width: 140, height: 140, borderRadius: 70, overflow: 'hidden', borderWidth: 4, borderColor: '#F1F5F9' },
  img: { width: '100%', height: '100%' },
  line: { width: 6, height: 100, backgroundColor: '#CFD8DC', borderRadius: 3, marginTop: 10 },
  footer: { alignItems: 'center' },
  degreeText: { fontSize: 40, fontWeight: 'bold', color: '#1A237E' },
  statusText: { fontSize: 16, color: '#78909C', marginTop: 5 }
});