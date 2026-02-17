import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  LayoutAnimation,
  Platform,
  UIManager,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../../components/Config';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const CurrentOpenings = ({ route, navigation }) => {
  const { companyId } = route.params;

  const [openings, setOpenings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedList, setExpandedList] = useState([]);
  const [studentData, setStudentData] = useState(null);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const user = storedUser ? JSON.parse(storedUser) : null;
      setStudentData(user);
      fetchCompanyOpenings(user?.Reg_No);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchCompanyOpenings = async (regNo) => {
    try {
      const res = await fetch(`${BASE_URL}/api/student/company-internships/${regNo}/${companyId}`);
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      let fetched = (data.Internships || []).map(item => ({
        ...item,
        applied: item.AlreadyApplied || false,
      }));
      setOpenings(fetched);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to fetch openings.');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (index) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedList(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
  };

  const handleApply = (index) => {
    Alert.alert(
      'Confirm Application',
      'Are you sure you want to apply for this internship?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes', onPress: () => applyInternship(index) },
      ]
    );
  };

  const applyInternship = async (index) => {
    const internship = openings[index];
    if (!studentData?.Reg_No) return;

    try {
      const response = await fetch(`${BASE_URL}/api/student/internship/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Reg_No: studentData.Reg_No,
          jobintern_id: internship.jobintern_id
        }),
      });

      const result = await response.json();
      if (result.Status === 'Success') {
        const updated = [...openings];
        updated[index].applied = true;
        setOpenings(updated);
        Alert.alert('Success', 'You have successfully applied for this internship.');
      } else {
        Alert.alert('Error', result.Message || 'Failed to apply.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong while applying.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Loading Openings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Company Openings</Text>
        <View style={styles.profileWrapper}>
          <View style={styles.profilePlaceholder}>
            <Text style={styles.profileInitial}>
              {studentData?.FullName ? studentData.FullName.charAt(0).toUpperCase() : 'S'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.container}>
        {openings.length > 0 ? (
          openings.map((item, i) => (
            <View key={i} style={styles.internshipCard}>
              <View style={styles.companyHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.jobTitle}>{item.jobintern_title}</Text>
                  <Text style={styles.companyName}>{item.CompanyName}</Text>
                  <Text style={styles.detailText}>📍 {item.job_location || 'N/A'}</Text>
                </View>

                {item.CompanyLogo ? (
                  <Image source={{ uri: `${BASE_URL}${item.CompanyLogo}` }} style={styles.companyLogo} />
                ) : (
                  <View style={styles.companyLogoPlaceholder}>
                    <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                      {item.CompanyName?.charAt(0) || 'C'}
                    </Text>
                  </View>
                )}

                <TouchableOpacity onPress={() => toggleExpand(i)}>
                  <Icon name={expandedList.includes(i) ? 'expand-less' : 'expand-more'} size={26} color="#007bff" />
                </TouchableOpacity>
              </View>

              {expandedList.includes(i) && (
                <View style={styles.expandedContent}>
                  <Text style={styles.detailText}>
                    <Text style={styles.label}>📝 Description:</Text> {item.job_description}
                  </Text>
                  <Text style={styles.detailText}>
                    <Text style={styles.label}>🎯 Skills:</Text> {item.MatchedSkills?.join(', ') || 'None'}
                  </Text>
                  <Text style={styles.detailText}>
                    <Text style={styles.label}>📚 Courses:</Text>{' '}
                    {item.MatchedCourses?.length
                      ? item.MatchedCourses.map(c => `${c.Course_Desc} (${c.Required_Grade})`).join(', ')
                      : 'None'}
                  </Text>
                  <Text style={styles.detailText}>
                    <Text style={styles.label}>⏰ Deadline:</Text>{' '}
                    {item.deadline ? new Date(item.deadline).toLocaleDateString() : 'N/A'}
                  </Text>

                  <TouchableOpacity
                    style={[styles.applyBtn, item.applied ? { backgroundColor: '#aaa' } : {}]}
                    disabled={item.applied}
                    onPress={() => handleApply(i)}
                  >
                    <Text style={styles.btnText}>{item.applied ? 'Applied' : 'Apply Now'}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        ) : (
          <Text style={styles.noInternText}>No openings available right now.</Text>
        )}
      </ScrollView>
    </View>
  );
};

export default CurrentOpenings;

// === STYLES ===
const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  title: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center' },
  profileWrapper: { width: 40, height: 40 },
  profilePlaceholder: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#4AE9C8',
    justifyContent: 'center', alignItems: 'center',
  },
  profileInitial: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  container: { flex: 1, marginBottom: 20, paddingHorizontal: 16, marginTop: 10 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  internshipCard: {
    backgroundColor: '#fff', borderRadius: 10, padding: 12,
    marginVertical: 6, borderWidth: 1, borderColor: '#ddd', elevation: 2,
  },
  companyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  companyLogo: { width: 50, height: 50, borderRadius: 8, marginLeft: 10 },
  companyLogoPlaceholder: {
    width: 50, height: 50, borderRadius: 8, backgroundColor: '#007bff',
    justifyContent: 'center', alignItems: 'center', marginLeft: 10,
  },
  jobTitle: { fontSize: 16, fontWeight: '700' },
  companyName: { fontSize: 14, color: '#007bff' },
  expandedContent: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8 },
  detailText: { color: '#444', fontSize: 13, marginVertical: 2 },
  label: { fontWeight: 'bold', color: '#222' },
  applyBtn: {
    backgroundColor: '#28a745', paddingVertical: 10, borderRadius: 6, alignItems: 'center', marginTop: 10,
  },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  noInternText: { textAlign: 'center', color: '#999', marginTop: 20 },
});
