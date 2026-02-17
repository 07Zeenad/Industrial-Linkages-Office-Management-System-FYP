import React, { useEffect, useState } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator 
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import axios from 'axios';
import BASE_URL from '../../components/Config';

const InviteCompaniesScreen = () => {
  const route = useRoute();
  const { jobFairId } = route.params;
  const adId = 2; // Replace with actual AD ID if dynamic

  const [companies, setCompanies] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alreadyInvited, setAlreadyInvited] = useState([]);

  useEffect(() => {
    fetchCompanies();
    fetchAlreadyInvited();
  }, []);

  // Fetch all companies
  const fetchCompanies = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/AD/companies/all`);
      setCompanies(res.data);
    } catch (error) {
      console.log('Error fetching companies:', error);
      Alert.alert('Error', 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  // Fetch companies already invited to this job fair
  const fetchAlreadyInvited = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/AD/jobfairsbyad/${adId}`);
      const jobFair = res.data.find(jf => jf.jf_id === jobFairId);
      if (jobFair?.invitedCompanies) {
        setAlreadyInvited(jobFair.invitedCompanies);
      }
    } catch (error) {
      console.log('Error fetching invited companies:', error);
    }
  };

  // Toggle selection
  const toggleSelect = (id) => {
    if (alreadyInvited.includes(id)) return; // cannot select already invited
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  // Send invitations
  const sendInvitations = async () => {
    if (selected.length === 0) return Alert.alert('Select at least one company');

    try {
      await axios.post(`${BASE_URL}/api/AD/invitecompanytojobfair`, {
        jobFairId,
        companyIds: selected,
        adId
      });
      Alert.alert('Success', 'Invitations sent!');
      setAlreadyInvited(prev => [...prev, ...selected]);
      setSelected([]);
    } catch (error) {
      console.log('Error sending invitations:', error);
      Alert.alert('Error', 'Failed to send invitations');
    }
  };

  if (loading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>Select Companies to Invite</Text>

      <FlatList
        data={companies}
        keyExtractor={item => item.c_id.toString()}
        renderItem={({ item }) => {
          const isSelected = selected.includes(item.c_id);
          const isInvited = alreadyInvited.includes(item.c_id);

          return (
            <TouchableOpacity
              style={[
                styles.companyItem, 
                isSelected && styles.selectedItem, 
                isInvited && styles.alreadyInvited
              ]}
              onPress={() => toggleSelect(item.c_id)}
              disabled={isInvited}
            >
              <Text style={{ fontSize: 16 }}>{item.c_name}</Text>
              <Text style={{ fontSize: 18 }}>
                {isInvited ? '✅ Invited' : isSelected ? '☑' : '⬜'}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity style={styles.sendBtn} onPress={sendInvitations}>
        <Text style={styles.sendBtnText}>Send Invitations</Text>
      </TouchableOpacity>
    </View>
  );
};

export default InviteCompaniesScreen;

const styles = StyleSheet.create({
  companyItem: { 
    padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, 
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 
  },
  selectedItem: { backgroundColor: '#e0f7f1' },
  alreadyInvited: { backgroundColor: '#d3d3d3' },
  sendBtn: { backgroundColor: '#4AE9C8', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 16 },
  sendBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
