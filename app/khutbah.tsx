import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

// استيراد عسكري المرور 👮‍♂️
import AudioManager from './AudioManager'; 

// 🚀 تم تحويل الخطب لروابط سحابية (Cloud URLs) لتخفيف حجم التطبيق!
const MY_KHUTBAHS = [
  { id: 0, title: 'نخلة في الجنة', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/a_palm_tree_in_paradise_by_abu_aldahdaht.m4a' },
  { id: 1, title: 'كيف نجت البشرية', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/how_did_humanity_escape_from_destruction.m4a' },
  { id: 2, title: 'وفاة سيدنا داوود', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/how_did_our_master_david_die_what_did_ou.m4a' },
  { id: 3, title: 'قصة المسافر', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/listen_to_an_interesting_travelers_story.m4a' },
  { id: 4, title: 'مخطط تقسيم الأمة', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/sheikh_muhammad_alarifi__the_plan_to_div.m4a' },
  { id: 5, title: 'قصة الحجاج بن يوسف', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/sheikh_muhammad_alarifi__the_story_of_al.m4a' },
  { id: 6, title: 'قصة هاروت وماروت', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/sheikh_muhammad_alarifi__the_story_of_ha.m4a' },
  { id: 7, title: 'قصة سيدنا إسحاق', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/sheikh_muhammad_alarifi__the_story_of_is.m4a' },
  { id: 8, title: 'قصة السيدة سارة', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/sheikh_muhammad_alarifi__the_story_of_sa.m4a' },
  { id: 9, title: 'معجزات القرآن', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/stories_of_miracles_in_the_quran__episod.m4a' },
  { id: 10, title: 'الحطاب الفقير والكنز', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/thestoryof_the_poor_woodcutter_and_an_un.m4a' },
  { id: 11, title: 'قصة بلال بن رباح', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_complete_story_of_bilal_bin_rabah__f.m4a' },
  { id: 12, title: 'العبد الصالح والجنة', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_great_story_of_the_servant_who_wante.m4a' },
  { id: 13, title: 'الرجل الذي أحرق القرآن', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_a_man_who_burned_the_quran_.m4a' },
  { id: 14, title: 'الفقير وزوجته', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_a_poor_man_whose_wife_left_.m4a' },
  { id: 15, title: 'الأب وأبنائه الأربعة', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_the_father_whose_children_e.m4a' },
  { id: 16, title: 'الأبرص والأقرع والأعمى', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_the_leper_the_bald_man_and_.m4a' },
  { id: 17, title: 'زواج النبي من خديجة', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_the_marriage_of_the_prophet.m4a' },
  { id: 18, title: 'أصحاب الأخدود', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_the_people_of_the_groove_is.m4a' },
  { id: 19, title: 'الراعي والـ 3 هدايا', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_the_poor_shepherd_the_three.m4a' },
  { id: 20, title: 'داوود وطالوت وجالوت', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_the_prophet_david_talut_gol.m4a' },
  { id: 21, title: 'الكنز الذي دمر صاحبه', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_story_of_the_treasure_that_destroyed.m4a' },
  { id: 22, title: 'الأختان اليتيمتان والظالم', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/the_two_orphan_sisters_and_the_oppressiv.m4a' },
  { id: 23, title: 'أصحاب الكهف', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/who_are_the_owners_of_the_cave_the_great.m4a' },
  { id: 24, title: 'من هو الخضر؟', file: 'https://archive.org/download/yaqeen-aleman-audio-2026/who_is_alkhader_where_was_his_meeting_wi.m4a' },
];

export default function AudioPlayer() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const isThisKhutbahActive = isPlaying && AudioManager.getCurrentSource() === MY_KHUTBAHS[currentIndex].file;

  const onStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis);
      setIsPlaying(status.isPlaying);
      if (status.didJustFinish) playNext();
    }
  };

  const loadAudio = async (index: number) => {
    setIsLoading(true);
    setCurrentIndex(index);
    // إرسال الرابط والعنوان لعسكري المرور
    await AudioManager.play(MY_KHUTBAHS[index].file, onStatusUpdate);
    setIsLoading(false);
  };

  const togglePlay = async () => {
    if (!isThisKhutbahActive) { loadAudio(currentIndex); return; }
    isPlaying ? await AudioManager.pause() : await AudioManager.resume();
  };

  const playNext = () => loadAudio((currentIndex + 1) % MY_KHUTBAHS.length);
  const playPrev = () => loadAudio((currentIndex - 1 + MY_KHUTBAHS.length) % MY_KHUTBAHS.length);

  const formatTime = (ms: number) => {
    if (!ms) return "0:00";
    const mins = Math.floor(ms / 60000);
    const secs = ((ms % 60000) / 1000).toFixed(0);
    return `${mins}:${Number(secs) < 10 ? '0' : ''}${secs}`;
  };

  return (
    <LinearGradient colors={['#0f172a', '#1e1b4b']} style={{flex:1}}>
      <SafeAreaView style={{flex:1}}>
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="arrow-forward" size={24} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>الخطب والدروس</Text>
            <MaterialCommunityIcons name="microphone" size={28} color="#fbbf24" />
        </View>

        <View style={styles.playerCard}>
            <MaterialCommunityIcons name="headphones" size={80} color="#fbbf24" />
            <Text style={styles.mainTitle}>{MY_KHUTBAHS[currentIndex].title}</Text>
            <Slider 
                style={{width: '100%', height: 40, marginTop: 15}} 
                minimumValue={0} 
                maximumValue={duration || 1} 
                value={position} 
                minimumTrackTintColor="#fbbf24" 
                onSlidingComplete={async (v) => { const s = AudioManager.getSound(); if(s) await s.setPositionAsync(v); }} 
            />
            <View style={styles.timeRow}>
              <Text style={styles.timeLabel}>{formatTime(position)}</Text>
              <Text style={styles.timeLabel}>{formatTime(duration)}</Text>
            </View>
            <View style={styles.btns}>
              <TouchableOpacity onPress={playPrev}><Ionicons name="play-skip-back" size={35} color="#FFF" /></TouchableOpacity>
              <TouchableOpacity onPress={togglePlay} style={styles.playCircle}>
                {isLoading ? <ActivityIndicator color="#000" /> : <Ionicons name={isThisKhutbahActive ? "pause" : "play"} size={45} color="#000" />}
              </TouchableOpacity>
              <TouchableOpacity onPress={playNext}><Ionicons name="play-skip-forward" size={35} color="#FFF" /></TouchableOpacity>
            </View>
        </View>

        <FlatList data={MY_KHUTBAHS} keyExtractor={item => item.id.toString()} renderItem={({ item, index }) => (
            <TouchableOpacity style={[styles.item, currentIndex === index && styles.activeItem]} onPress={() => loadAudio(index)}>
              <Text style={[styles.itemText, currentIndex === index && {color: '#fbbf24'}]}>{item.title}</Text>
              {currentIndex === index && isThisKhutbahActive && <MaterialCommunityIcons name="volume-high" size={20} color="#fbbf24" />}
            </TouchableOpacity>
        )} />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent:'center', alignItems:'center' },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  playerCard: { alignItems: 'center', padding: 20, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 30, margin: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  mainTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginTop: 10, textAlign:'center' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' }, timeLabel: { color: '#94a3b8', fontSize: 12 },
  btns: { flexDirection: 'row', alignItems: 'center', marginTop: 15 },
  playCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#fbbf24', justifyContent: 'center', alignItems: 'center', marginHorizontal: 30 },
  item: { flexDirection: 'row-reverse', padding: 18, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', alignItems:'center', justifyContent: 'space-between' },
  itemText: { color: '#cbd5e1', fontSize: 16, textAlign: 'right' },
  activeItem: { backgroundColor: 'rgba(251, 191, 36, 0.05)' }
});