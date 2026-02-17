import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../../components/Config';

const CompaniesShowStdSide = ({ navigation }) => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [regNo, setRegNo] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [currentTab, setCurrentTab] = useState('Companies');
  const [fetchingJobId, setFetchingJobId] = useState(false);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setRegNo(user.Reg_No);
        setStudentData(user);
        await loadCompanies(user.Reg_No);
      }
    } catch (e) {
      console.log('Error fetching student data:', e);
    }
  };

  const loadCompanies = async (regNo) => {
    try {
      const res = await fetch(`${BASE_URL}/api/student/getCompaniesWithStudentStatus/${regNo}`);
      const txt = await res.text();
      setCompanies(txt ? JSON.parse(txt) : []);
    } catch (e) {
      console.log(e);
      Alert.alert('Error', 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status) => {
    if (!status) return 'Not Applied';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const canFeedback = (completion_status) => {
    const st = (completion_status || '').trim().toLowerCase();
    return st === 'ongoing' || st === 'completed';
  };

  const handleFeedback = async (item) => {
    if (!item.app_id) {
      Alert.alert('Error', 'You cannot submit feedback before applying for this internship.');
      return;
    }

    if (!canFeedback(item.completion_status)) {
      Alert.alert('Not Allowed', 'Feedback is only available for ongoing or completed internships.');
      return;
    }

    setFetchingJobId(true);
    try {
      // 1) Get JobInternId (required by old feedback status API)
      const res = await fetch(`${BASE_URL}/api/student/getJobInternId/${item.app_id}`);
      const data = await res.json();

      if (!data?.JobInternId) {
        Alert.alert('Error', 'JobInternId not found for this application.');
        return;
      }

      const jobInternId = data.JobInternId;

      // 2) Check if already submitted (DO NOT NAVIGATE if yes)
      const resStatus = await fetch(`${BASE_URL}/api/student/getFeedbackStatus/${regNo}/${jobInternId}`);
      const statusJson = await resStatus.json();

      if (statusJson?.HasSubmitted) {
        Alert.alert('Feedback', 'You have already submitted feedback for this internship.');
        return; // ✅ stop here (no navigation)
      }

      // 3) Navigate to original feedback form
      navigation.navigate('FeedbackFormScreen', {
        jobInternId,
        appId: item.app_id,
        regNo,
      });

    } catch (err) {
      console.log('Feedback click error:', err);
      Alert.alert('Error', 'Unable to open feedback. Try again later.');
    } finally {
      setFetchingJobId(false);
    }
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#222" />
        </TouchableOpacity>
        <Text style={styles.title}>Companies</Text>
        <View style={styles.profileWrapper}>
          <View style={styles.profilePlaceholder}>
            <Text style={styles.profileInitial}>
              {studentData?.FullName ? studentData.FullName.charAt(0).toUpperCase() : 'S'}
            </Text>
          </View>
        </View>
      </View>

      {/* BODY */}
      <ScrollView style={styles.body}>
        {loading ? (
          <ActivityIndicator size={40} style={{ marginTop: 50 }} />
        ) : companies.length ? (
          companies.map((item, i) => {
            const feedbackEnabled = canFeedback(item.completion_status);

            return (
              <View key={i} style={styles.card}>
                <View style={styles.rowTop}>
                  <Text style={styles.companyName}>{item.c_name}</Text>
                  <Text style={styles.status}>
                    Internship Status: {getStatusText(item.completion_status)}
                  </Text>
                </View>

                <View style={styles.row}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.info}>📧 {item.c_email}</Text>
                    <Text style={styles.info}>🏢 {item.c_address}</Text>
                    <Text style={styles.info}>👤 {item.c_focalperson || 'Not Assigned'}</Text>

                    <View style={styles.btnRow}>
                      <TouchableOpacity
                        style={styles.btn}
                        onPress={() =>
                          navigation.navigate('CurrentOpenings', {
                            companyId: item.c_id,
                            regNo: regNo,
                          })
                        }
                      >
                        <Text style={styles.btnText}>View Openings</Text>
                      </TouchableOpacity>

                      {/* ✅ Feedback button stays enabled for ongoing/completed even if already submitted */}
                      <TouchableOpacity
                        style={[
                          styles.btn,
                          { backgroundColor: feedbackEnabled ? '#007bff' : '#ccc' },
                        ]}
                        disabled={!feedbackEnabled || fetchingJobId}
                        onPress={() => handleFeedback(item)}
                      >
                        {fetchingJobId ? (
                          <ActivityIndicator color="#fff" />
                        ) : (
                          <Text style={styles.btnText}>Feedback</Text>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                  {item.c_logo ? (
                    <Image source={{ uri: `${BASE_URL}${item.c_logo}` }} style={styles.logo} />
                  ) : (
                    <View style={styles.logoPlaceholder}>
                      <Text style={styles.logoInitial}>{item.c_name?.charAt(0).toUpperCase()}</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })
        ) : (
          <Text style={styles.noText}>No companies found.</Text>
        )}
      </ScrollView>

      {/* NAVBAR */}
      <View style={styles.navbar}>
        {[
          { icon: 'home', label: 'Home', route: 'StudentHomeScreen' },
          { icon: 'school', label: 'Companies', route: 'CompaniesShowStdSide' },
          { icon: 'notifications', label: 'Notifications', route: 'StudentCompanyNotifications' },
        ].map((tab, index) => (
          <TouchableOpacity
            key={index}
            style={styles.navItem}
            onPress={() => {
              setCurrentTab(tab.label);
              navigation.navigate(tab.route);
            }}
          >
            <Icon name={tab.icon} size={26} color={currentTab === tab.label ? '#007bff' : '#888'} />
            <Text style={[styles.navText, { color: currentTab === tab.label ? '#007bff' : '#888' }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
};

export default CompaniesShowStdSide;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#f5f6fa' },
  header: { padding: 14, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: '#eee' },
  title: { flex: 1, textAlign: 'center', fontSize: 19, fontWeight: '700', color: '#333' },
  profileWrapper: { width: 50, height: 50 },
  profilePlaceholder: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#4AE9C8', justifyContent: 'center', alignItems: 'center' },
  profileInitial: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  body: { padding: 14, marginBottom: 70 },
  card: { borderWidth: 1, borderColor: '#ddd', backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 14, elevation: 3 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  companyName: { fontSize: 18, fontWeight: '700', color: '#007bff', flex: 1 },
  status: { fontSize: 14, fontWeight: '700', color: '#007bff' },
  info: { fontSize: 14, color: '#555', marginTop: 2 },
  btnRow: { flexDirection: 'row', marginTop: 12, justifyContent: 'space-between' },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 6, marginHorizontal: 3, alignItems: 'center', backgroundColor: 'green' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  logo: { width: 90, height: 90, borderRadius: 12, backgroundColor: '#eee' },
  logoPlaceholder: { width: 90, height: 90, borderRadius: 12, backgroundColor: '#007bff', justifyContent: 'center', alignItems: 'center' },
  logoInitial: { color: '#fff', fontSize: 32, fontWeight: '700' },
  noText: { textAlign: 'center', color: '#888', marginTop: 20 },
  navbar: { height: 60, backgroundColor: '#f9f9f9', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderColor: '#ddd', position: 'absolute', bottom: 0, left: 0, right: 0 },
  navItem: { alignItems: 'center' },
  navText: { fontSize: 12, marginTop: 2 },
});
