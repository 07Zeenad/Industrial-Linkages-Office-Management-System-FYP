import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import BASE_URL from '../../components/Config';

const JobFairsScreen = () => {
  const navigation = useNavigation();
  const [jobFairs, setJobFairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const adId = 2;

  useEffect(() => { fetchJobFairs(); }, []);

  const fetchJobFairs = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/AD/getjobfairs?adId=${adId}`);
      setJobFairs(res.data);
    } catch (error) { console.log(error); } 
    finally { setLoading(false); }
  };

  const renderItem = ({ item }) => (
    <View style={styles.jobFairItem}>
      <Text style={styles.title}>{item.jf_title}</Text>
      <Text>{item.jf_venue} | {new Date(item.jf_date).toLocaleDateString()}</Text>
      <TouchableOpacity
        style={styles.inviteBtn}
        onPress={() => navigation.navigate('InviteCompaniesScreen', { jobFairId: item.jf_id })}
      >
        <Text style={styles.inviteBtnText}>Invite Companies</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return <FlatList data={jobFairs} keyExtractor={item => item.jf_id.toString()} renderItem={renderItem} contentContainerStyle={{ padding: 16 }} />;
};

export default JobFairsScreen;

const styles = StyleSheet.create({
  jobFairItem: { padding: 16, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  inviteBtn: { marginTop: 10, backgroundColor: '#4AE9C8', padding: 10, borderRadius: 8, alignItems: 'center' },
  inviteBtnText: { color: '#fff', fontWeight: '600' },
});
