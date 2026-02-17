import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import BASE_URL from '../../components/Config';

const questions = [
  { id: 1, text: 'Did the company provide clear instructions for your tasks?' },
  { id: 2, text: 'Are you satisfied with the work environment and guidance?' },
  { id: 3, text: 'Would you recommend this company to other students?' },
];

const FeedbackFormScreen = ({ navigation, route }) => {
  const { jobInternId, regNo, appId } = route.params;

  const [answers, setAnswers] = useState({});
  const [comments, setComments] = useState({});
  const [overallFeedback, setOverallFeedback] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (regNo && jobInternId) checkFeedbackStatus();
  }, [regNo, jobInternId]);

  const checkFeedbackStatus = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/student/getFeedbackStatus/${regNo}/${jobInternId}`);
      const data = await res.json();
      if (data.HasSubmitted) {
        Alert.alert(
          'Feedback',
          'You have already submitted feedback for this internship.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (err) {
      console.log('Check feedback error:', err);
    }
  };

  const handleAnswer = (qId, value) => setAnswers({ ...answers, [qId]: value });
  const handleComment = (qId, text) => setComments({ ...comments, [qId]: text });

  const submitFeedback = async () => {
    if (!jobInternId || !appId) {
      Alert.alert('Error', 'Invalid internship details.');
      return;
    }

    if (questions.some(q => !answers[q.id])) {
      Alert.alert("Error", "Please answer all questions");
      return;
    }

    const feedbackData = {
      AppId: appId,
      JobInternId: jobInternId,
      StudentRegNo: regNo,
      Question1Answer: answers[1],
      Question1Comment: comments[1] || '',
      Question2Answer: answers[2],
      Question2Comment: comments[2] || '',
      Question3Answer: answers[3],
      Question3Comment: comments[3] || '',
      OverallFeedback: overallFeedback
    };

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/student/submit-feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackData),
      });

      const data = await res.json();
      if (res.ok) {
        Alert.alert("Success", "Feedback submitted successfully", [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        Alert.alert("Error", data.Message || JSON.stringify(data));
      }
    } catch (err) {
      console.log('Submit feedback error:', err);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#222" />
        </TouchableOpacity>
        <Text style={styles.title}>Submit Feedback</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 20 }}>
        {questions.map(q => (
          <View key={q.id} style={styles.questionCard}>
            <Text style={styles.questionText}>{q.text}</Text>

            <View style={styles.radioRow}>
              {['Yes', 'No'].map(option => (
                <TouchableOpacity
                  key={option}
                  style={[styles.radioBtn, answers[q.id] === option && styles.radioBtnSelected]}
                  onPress={() => handleAnswer(q.id, option)}
                >
                  <Text style={[styles.radioText, answers[q.id] === option && { color: '#fff', fontWeight: '700' }]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.commentInput}
              placeholder="Additional comment (optional)"
              multiline
              numberOfLines={2}
              value={comments[q.id] || ''}
              onChangeText={text => handleComment(q.id, text)}
            />
          </View>
        ))}

        <View style={styles.overallCard}>
          <Text style={styles.questionText}>Additional Comments (optional)</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Write your overall feedback..."
            multiline
            numberOfLines={4}
            value={overallFeedback}
            onChangeText={setOverallFeedback}
          />
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={submitFeedback} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Feedback</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default FeedbackFormScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#f5f6fa' },
  header: { padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  title: { fontSize: 18, fontWeight: '700', color: '#333' },
  body: { padding: 16 },
  questionCard: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 14, borderWidth: 1, borderColor: '#ddd' },
  questionText: { fontSize: 15, fontWeight: '600', marginBottom: 8 },
  radioRow: { flexDirection: 'row', gap: 12 },
  radioBtn: { flex: 1, paddingVertical: 10, borderRadius: 6, borderWidth: 1, borderColor: '#007bff', alignItems: 'center', backgroundColor: '#fff' },
  radioBtnSelected: { backgroundColor: '#007bff', borderColor: '#007bff' },
  radioText: { color: '#007bff', fontWeight: '600' },
  commentInput: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8, marginTop: 8 },
  overallCard: { backgroundColor: '#fff', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#ddd', marginBottom: 14 },
  textArea: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, textAlignVertical: 'top', marginTop: 6 },
  submitBtn: { backgroundColor: '#28a745', paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
