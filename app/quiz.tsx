import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions, Animated, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

// استدعاء البيانات
import { QUIZ_DATA } from './quizData'; 
import { TF_DATA, MATCH_DATA, FLIP_DATA } from './gamesData'; 

const { width } = Dimensions.get('window');
const shuffleArray = (array: any[]) => [...array].sort(() => 0.5 - Math.random());

export default function QuizScreen() {
  const [activeTab, setActiveTab] = useState('quiz'); 
  const [activeGame, setActiveGame] = useState<string | null>(null); 
  const [score, setScore] = useState(0);

  // --- حالات لعبة التوصيل (مستويات 4×4) ---
  const ITEMS_PER_LEVEL = 4;
  const [matchLevel, setMatchLevel] = useState(1);
  const [leftItems, setLeftItems] = useState<any[]>([]);
  const [rightItems, setRightItems] = useState<any[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [matchFinished, setMatchFinished] = useState(false);

  // --- حالات صح أم خطأ ---
  const [tfIndex, setTfIndex] = useState(0);
  const [tfShowExplanation, setTfShowExplanation] = useState(false);
  const [tfIsCorrect, setTfIsCorrect] = useState(false);

  // --- حالات اللعبة الـ 3D ---
  const [flipIndex, setFlipIndex] = useState(0);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const [isFlipped, setIsFlipped] = useState(false);

  // --- حالات تحدي الأسئلة ---
  const [sessionQuestions, setSessionQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const rewardAnim = useRef(new Animated.Value(0)).current;

  // 🧩 نظام تحميل مستويات التوصيل
  const loadMatchLevel = (level: number) => {
    const startIndex = (level - 1) * ITEMS_PER_LEVEL;
    const levelData = MATCH_DATA.slice(startIndex, startIndex + ITEMS_PER_LEVEL);
    
    if (levelData.length < ITEMS_PER_LEVEL) {
      setMatchFinished(true); // اللعبة كلها خلصت
      return;
    }
    
    setLeftItems(shuffleArray([...levelData]));
    setRightItems(shuffleArray([...levelData]));
    setMatchedPairs([]);
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchLevel(level);
  };

  useEffect(() => {
    if (activeGame === 'match') {
      setMatchFinished(false);
      loadMatchLevel(1);
    }
  }, [activeGame]);

  const handleMatchSelect = (id: number, side: 'left' | 'right') => {
    if (matchedPairs.includes(id)) return;
    if (side === 'left') setSelectedLeft(id);
    else setSelectedRight(id);
  };

  useEffect(() => {
    if (selectedLeft !== null && selectedRight !== null) {
      if (selectedLeft === selectedRight) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setMatchedPairs(prev => [...prev, selectedLeft]);
        setScore(s => s + 20);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      setTimeout(() => { setSelectedLeft(null); setSelectedRight(null); }, 400);
    }
  }, [selectedLeft, selectedRight]);

  const goToNextMatchLevel = () => {
    loadMatchLevel(matchLevel + 1);
  };

  // بداية تحدي الأسئلة
  useEffect(() => { startNewQuiz(); }, []);

  const startNewQuiz = () => {
    setSessionQuestions(shuffleArray(QUIZ_DATA).slice(0, 10));
    setCurrentQ(0); setScore(0); setSelectedOption(null); setIsAnswered(false); setQuizFinished(false);
  };

  const handleQuizAnswer = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index); setIsAnswered(true);
    if (index === sessionQuestions[currentQ].correctIndex) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore(prev => prev + sessionQuestions[currentQ].reward);
      Animated.sequence([
        Animated.timing(rewardAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(rewardAnim, { toValue: 0, duration: 300, delay: 1000, useNativeDriver: true })
      ]).start();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setTimeout(() => {
      if (currentQ < sessionQuestions.length - 1) {
        setCurrentQ(prev => prev + 1); setSelectedOption(null); setIsAnswered(false);
      } else { setQuizFinished(true); }
    }, 1200);
  };

  // دوال صح أم خطأ
  const handleTFAnswer = (userChoice: boolean) => {
    const correct = userChoice === TF_DATA[tfIndex].isTrue;
    setTfIsCorrect(correct);
    setTfShowExplanation(true);
    if (correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore(s => s + 10);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const nextTFQuestion = () => {
    setTfShowExplanation(false);
    if (tfIndex < TF_DATA.length - 1) setTfIndex(i => i + 1);
    else setActiveGame(null); 
  };

  // دوال اللعبة 3D
  const triggerFlip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(flipAnim, { toValue: isFlipped ? 0 : 180, friction: 8, tension: 10, useNativeDriver: true }).start();
    setIsFlipped(!isFlipped);
  };

  const nextFlipCard = () => {
    if (flipIndex < FLIP_DATA.length - 1) {
      setIsFlipped(false);
      flipAnim.setValue(0);
      setFlipIndex(i => i + 1);
    } else {
      setActiveGame(null);
    }
  };

  const frontInterpolate = flipAnim.interpolate({ inputRange: [0, 180], outputRange: ['0deg', '180deg'] });
  const backInterpolate = flipAnim.interpolate({ inputRange: [0, 180], outputRange: ['180deg', '360deg'] });

  if (sessionQuestions.length === 0) return <View style={styles.container} />;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0f172a', '#312e81']} style={styles.full}>
        <SafeAreaView style={styles.safe}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => activeGame ? setActiveGame(null) : router.back()} style={styles.backBtn}>
              <Ionicons name={activeGame ? "arrow-back" : "arrow-forward"} size={28} color="#FFF" />
            </TouchableOpacity>
            <View style={styles.scoreBoard}>
              <Text style={styles.scoreText}>{score}</Text>
              <FontAwesome5 name="coins" size={20} color="#fbbf24" />
            </View>
          </View>

          {!activeGame && (
            <View style={styles.tabsContainer}>
              <TouchableOpacity style={[styles.tab, activeTab === 'quiz' && styles.activeTab]} onPress={() => setActiveTab('quiz')}>
                <Text style={[styles.tabText, activeTab === 'quiz' && styles.activeTabText]}>أسئلة دينية</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tab, activeTab === 'games' && styles.activeTab]} onPress={() => setActiveTab('games')}>
                <Text style={[styles.tabText, activeTab === 'games' && styles.activeTabText]}>مدينة الألعاب</Text>
              </TouchableOpacity>
            </View>
          )}

          <ScrollView contentContainerStyle={styles.scrollArea}>
            
            {/* قسم الأسئلة الدينية */}
            {activeTab === 'quiz' && !activeGame && (
              <View>
                {quizFinished ? (
                  <View style={styles.resultCard}>
                    <FontAwesome5 name="trophy" size={80} color="#fbbf24" />
                    <Text style={styles.resultTitle}>انتهى التحدي!</Text>
                    <Text style={styles.resultScore}>لقد جمعت {score} نقطة 🥇</Text>
                    <TouchableOpacity style={styles.restartBtn} onPress={startNewQuiz}>
                      <Text style={styles.restartText}>العب جولة جديدة</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View>
                    <View style={styles.questionBox}>
                      <Text style={styles.qCounter}>سؤال {currentQ + 1} من {sessionQuestions.length}</Text>
                      <Text style={styles.qText}>{sessionQuestions[currentQ].question}</Text>
                      <View style={styles.rewardTag}>
                        <Text style={styles.rewardText}>+{sessionQuestions[currentQ].reward} نقطة</Text>
                      </View>
                    </View>

                    {sessionQuestions[currentQ].options.map((opt: string, index: number) => {
                      let cardStyle = styles.optCard;
                      let icon = null;
                      if (isAnswered) {
                        if (index === sessionQuestions[currentQ].correctIndex) {
                          cardStyle = styles.correctOpt; icon = <Ionicons name="checkmark-circle" size={24} color="#10b981" />;
                        } else if (index === selectedOption) {
                          cardStyle = styles.wrongOpt; icon = <Ionicons name="close-circle" size={24} color="#ef4444" />;
                        }
                      } else if (index === selectedOption) { cardStyle = styles.selectedOpt; }

                      return (
                        <TouchableOpacity key={index} style={cardStyle} onPress={() => handleQuizAnswer(index)} activeOpacity={0.8}>
                          <Text style={styles.optText}>{opt}</Text>
                          {icon}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            )}

            {/* قائمة مدينة الألعاب */}
            {activeTab === 'games' && !activeGame && (
              <View style={styles.gameMenu}>
                <Text style={styles.sectionTitle}>اختر لعبتك المفضلة 🎮</Text>
                
                <TouchableOpacity style={styles.gameCard} onPress={() => setActiveGame('tf')} activeOpacity={0.8}>
                  <View style={[styles.gameIconBox, { backgroundColor: '#e0e7ff' }]}><MaterialCommunityIcons name="check-decagram" size={40} color="#4f46e5" /></View>
                  <View style={styles.gameInfo}>
                    <Text style={styles.gameTitle}>صح أم خطأ (مع الشرح)</Text>
                    <Text style={styles.gameDesc}>اختبر معلوماتك وتعرف على السبب</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity style={styles.gameCard} onPress={() => setActiveGame('match')} activeOpacity={0.8}>
                  <View style={[styles.gameIconBox, { backgroundColor: '#d1fae5' }]}><MaterialCommunityIcons name="puzzle-check" size={40} color="#10b981" /></View>
                  <View style={styles.gameInfo}>
                    <Text style={styles.gameTitle}>توصيل الآيات (مستويات)</Text>
                    <Text style={styles.gameDesc}>اربط بداية الآية بنهايتها 4×4</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity style={styles.gameCard} onPress={() => setActiveGame('flip3d')} activeOpacity={0.8}>
                  <View style={[styles.gameIconBox, { backgroundColor: '#fce7f3' }]}><MaterialCommunityIcons name="cards-playing-outline" size={40} color="#db2777" /></View>
                  <View style={styles.gameInfo}>
                    <Text style={styles.gameTitle}>البطاقات الـ 3D</Text>
                    <Text style={styles.gameDesc}>لعبة الذاكرة التفاعلية ثلاثية الأبعاد</Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}

            {/* الألعاب التفاعلية */}
            {/* 1. صح أم خطأ */}
            {activeGame === 'tf' && (
              <View style={styles.tfContainer}>
                <Text style={styles.tfProgress}>سؤال {tfIndex + 1} من {TF_DATA.length}</Text>
                <View style={styles.tfCard}>
                  <Text style={styles.tfQuestionText}>{TF_DATA[tfIndex].text}</Text>
                </View>

                {!tfShowExplanation ? (
                  <View style={styles.tfButtonsRow}>
                    <TouchableOpacity style={[styles.tfBtn, styles.falseBtn]} onPress={() => handleTFAnswer(false)}>
                      <Ionicons name="close" size={40} color="#FFF" />
                      <Text style={styles.tfBtnText}>خطأ</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.tfBtn, styles.trueBtn]} onPress={() => handleTFAnswer(true)}>
                      <Ionicons name="checkmark" size={40} color="#FFF" />
                      <Text style={styles.tfBtnText}>صـح</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Animated.View style={[styles.explanationCard, tfIsCorrect ? styles.expCorrect : styles.expWrong]}>
                    <Text style={styles.expResult}>{tfIsCorrect ? 'إجابة صحيحة ✅' : 'إجابة خاطئة ❌'}</Text>
                    <Text style={styles.expText}>{TF_DATA[tfIndex].explanation}</Text>
                    <TouchableOpacity style={styles.nextBtn} onPress={nextTFQuestion}>
                      <Text style={styles.nextBtnText}>استمرار</Text>
                    </TouchableOpacity>
                  </Animated.View>
                )}
              </View>
            )}

            {/* 2. لعبة التوصيل (مستويات 4×4) */}
            {activeGame === 'match' && (
              <View style={styles.matchContainer}>
                {matchFinished ? (
                  <View style={styles.resultCard}>
                    <FontAwesome5 name="medal" size={80} color="#10b981" />
                    <Text style={styles.resultTitle}>أتممت كل المستويات!</Text>
                    <TouchableOpacity style={styles.restartBtn} onPress={() => setActiveGame(null)}>
                      <Text style={styles.restartText}>العودة للقائمة</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    <Text style={styles.tfProgress}>المستوى {matchLevel}</Text>
                    <View style={styles.matchColumns}>
                      {/* العمود الأيمن */}
                      <View style={styles.column}>
                        {leftItems.map(item => {
                          const isMatched = matchedPairs.includes(item.id);
                          const isSelected = selectedLeft === item.id;
                          return (
                            <TouchableOpacity key={`l-${item.id}`} style={[styles.matchBox, isMatched && styles.matchSuccess, isSelected && styles.matchSelected]} onPress={() => handleMatchSelect(item.id, 'left')} disabled={isMatched}>
                              <Text style={[styles.matchText, isMatched && {color: '#FFF'}]}>{item.left}</Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                      {/* العمود الأيسر */}
                      <View style={styles.column}>
                        {rightItems.map(item => {
                          const isMatched = matchedPairs.includes(item.id);
                          const isSelected = selectedRight === item.id;
                          return (
                            <TouchableOpacity key={`r-${item.id}`} style={[styles.matchBox, isMatched && styles.matchSuccess, isSelected && styles.matchSelected]} onPress={() => handleMatchSelect(item.id, 'right')} disabled={isMatched}>
                              <Text style={[styles.matchText, isMatched && {color: '#FFF'}]}>{item.right}</Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                    
                    {/* زر المستوى التالي */}
                    {matchedPairs.length === ITEMS_PER_LEVEL && (
                      <TouchableOpacity style={[styles.nextBtn, {marginTop: 20}]} onPress={goToNextMatchLevel}>
                        <Text style={styles.nextBtnText}>انتقل للمستوى التالي 🚀</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            )}

            {/* 3. البطاقات 3D */}
            {activeGame === 'flip3d' && (
              <View style={styles.tfContainer}>
                <Text style={styles.tfProgress}>بطاقة {flipIndex + 1} من {FLIP_DATA.length}</Text>
                
                <TouchableOpacity onPress={triggerFlip} activeOpacity={1}>
                  <View style={styles.flipContainer}>
                    <Animated.View style={[styles.flipCard, styles.flipCardFront, { transform: [{ rotateY: frontInterpolate }] }]}>
                      <MaterialCommunityIcons name="help-circle-outline" size={60} color="#4f46e5" style={{marginBottom: 10}} />
                      <Text style={styles.flipText}>{FLIP_DATA[flipIndex].front}</Text>
                    </Animated.View>
                    
                    <Animated.View style={[styles.flipCard, styles.flipCardBack, { transform: [{ rotateY: backInterpolate }] }]}>
                      <MaterialCommunityIcons name="lightbulb-on" size={60} color="#fbbf24" style={{marginBottom: 10}} />
                      <Text style={[styles.flipText, {color: '#FFF'}]}>{FLIP_DATA[flipIndex].back}</Text>
                    </Animated.View>
                  </View>
                </TouchableOpacity>

                {isFlipped && (
                  <TouchableOpacity style={[styles.nextBtn, {marginTop: 40}]} onPress={nextFlipCard}>
                    <Text style={styles.nextBtnText}>البطاقة التالية</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  full: { flex: 1 },
  safe: { flex: 1 },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { padding: 5 },
  scoreBoard: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 25, borderWidth: 1, borderColor: '#fbbf24' },
  scoreText: { color: '#fbbf24', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
  
  tabsContainer: { flexDirection: 'row-reverse', marginHorizontal: 20, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 20, padding: 6, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 15 },
  activeTab: { backgroundColor: '#4f46e5', shadowColor: '#4f46e5' },
  tabText: { color: '#94a3b8', fontSize: 16, fontWeight: 'bold' },
  activeTabText: { color: '#FFF' },
  scrollArea: { padding: 20, paddingBottom: 50 },

  // الأسئلة الدينية (الاختياري)
  questionBox: { backgroundColor: 'rgba(255,255,255,0.95)', padding: 25, borderRadius: 30, alignItems: 'center', marginBottom: 30, elevation: 5 },
  qCounter: { color: '#4f46e5', fontSize: 15, fontWeight: 'bold', marginBottom: 12 },
  qText: { color: '#1e293b', fontSize: 22, fontWeight: 'bold', textAlign: 'center', lineHeight: 34 },
  rewardTag: { position: 'absolute', top: -15, backgroundColor: '#fbbf24', paddingHorizontal: 18, paddingVertical: 6, borderRadius: 20, elevation: 5 },
  rewardText: { color: '#000', fontWeight: 'bold', fontSize: 15 },
  optCard: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', padding: 22, borderRadius: 20, marginBottom: 15, borderWidth: 2, borderColor: 'transparent' },
  selectedOpt: { backgroundColor: 'rgba(79, 70, 229, 0.2)', borderColor: '#4f46e5' },
  correctOpt: { backgroundColor: 'rgba(16, 185, 129, 0.2)', borderColor: '#10b981' },
  wrongOpt: { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderColor: '#ef4444' },
  optText: { color: '#FFF', fontSize: 18, flex: 1, textAlign: 'right', marginRight: 15, fontWeight: '600' },
  rewardAnim: { position: 'absolute', top: '40%', alignSelf: 'center', backgroundColor: 'rgba(251, 191, 36, 0.95)', padding: 20, borderRadius: 30, elevation: 10, zIndex: 100 },
  rewardAnimTxt: { color: '#000', fontSize: 22, fontWeight: 'bold' },
  resultCard: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', padding: 40, borderRadius: 35, marginTop: 40, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  resultTitle: { color: '#FFF', fontSize: 32, fontWeight: 'bold', marginTop: 25 },
  resultScore: { color: '#fbbf24', fontSize: 22, fontWeight: 'bold', marginTop: 15, marginBottom: 35 },
  restartBtn: { backgroundColor: '#4f46e5', paddingHorizontal: 45, paddingVertical: 18, borderRadius: 30, elevation: 5 },
  restartText: { color: '#FFF', fontSize: 19, fontWeight: 'bold' },

  // قائمة الألعاب
  sectionTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'right' },
  gameMenu: { width: '100%' },
  gameCard: { flexDirection: 'row-reverse', backgroundColor: 'rgba(255,255,255,0.95)', padding: 20, borderRadius: 25, marginBottom: 15, alignItems: 'center' },
  gameIconBox: { width: 65, height: 65, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  gameInfo: { flex: 1 },
  gameTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', textAlign: 'right' },
  gameDesc: { fontSize: 13, color: '#64748b', textAlign: 'right', marginTop: 4 },

  // صح أم خطأ
  tfContainer: { alignItems: 'center', marginTop: 20, width: '100%' },
  tfProgress: { color: '#a5b4fc', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  tfCard: { width: '100%', backgroundColor: '#FFF', padding: 30, borderRadius: 30, minHeight: 200, justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  tfQuestionText: { fontSize: 24, color: '#1e293b', fontWeight: 'bold', textAlign: 'center', lineHeight: 36 },
  tfButtonsRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', width: '100%' },
  tfBtn: { width: '48%', paddingVertical: 20, borderRadius: 25, alignItems: 'center' },
  trueBtn: { backgroundColor: '#10b981' },
  falseBtn: { backgroundColor: '#ef4444' },
  tfBtnText: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginTop: 5 },
  explanationCard: { width: '100%', padding: 25, borderRadius: 25, alignItems: 'center' },
  expCorrect: { backgroundColor: 'rgba(16, 185, 129, 0.9)' },
  expWrong: { backgroundColor: 'rgba(239, 68, 68, 0.9)' },
  expResult: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  expText: { color: '#FFF', fontSize: 16, textAlign: 'center', lineHeight: 28, marginBottom: 20 },
  nextBtn: { backgroundColor: '#FFF', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 20, width: '100%', alignItems: 'center' },
  nextBtnText: { color: '#1e293b', fontSize: 18, fontWeight: 'bold' },

  // التوصيل
  matchContainer: { width: '100%', alignItems: 'center' },
  matchColumns: { flexDirection: 'row-reverse', justifyContent: 'space-between', width: '100%' },
  column: { width: '48%' },
  matchBox: { backgroundColor: '#FFF', padding: 20, borderRadius: 15, marginBottom: 10, alignItems: 'center', justifyContent: 'center', minHeight: 80 },
  matchSelected: { backgroundColor: '#fbbf24', borderWidth: 2, borderColor: '#f59e0b' },
  matchSuccess: { backgroundColor: '#10b981' },
  matchText: { color: '#1e293b', fontSize: 16, fontWeight: 'bold', textAlign: 'center' },

  // 3D البطاقات
  hintText: { color: '#cbd5e1', fontSize: 14, marginBottom: 20 },
  flipContainer: { width: width * 0.8, height: width * 0.8, alignItems: 'center', justifyContent: 'center' },
  flipCard: { width: '100%', height: '100%', position: 'absolute', backfaceVisibility: 'hidden', borderRadius: 30, alignItems: 'center', justifyContent: 'center', padding: 20, elevation: 10 },
  flipCardFront: { backgroundColor: '#FFF' },
  flipCardBack: { backgroundColor: '#4f46e5' },
  flipText: { fontSize: 26, fontWeight: 'bold', color: '#1e293b', textAlign: 'center', lineHeight: 40 }
});