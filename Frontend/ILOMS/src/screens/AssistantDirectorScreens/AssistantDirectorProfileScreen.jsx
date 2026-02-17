import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ScrollView 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import BASE_URL from '../../components/Config';

const AssistantDirectorProfileScreen = () => {
  const navigation = useNavigation();
  const [profile, setProfile] = useState({
    user_id: '',
    name: '',
    email: '',
    ad_password: '',
    institute_name: '',
    institute_address: '',
    institute_representative: '',
    institute_designation: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const user = userData ? JSON.parse(userData) : null;
      if (!user) return;

      setProfile(prev => ({ ...prev, user_id: user.user_id }));

      const response = await fetch(`${BASE_URL}/api/AD/get-profile/${user.user_id}`);
      const data = await response.json();
      setProfile({
        ...profile,
        ...data,
        ad_password: '', // don't prefill password for security
      });
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      if (!profile.name || !profile.email) {
        Alert.alert('Validation', 'Name and Email are required.');
        return;
      }

      const response = await fetch(`${BASE_URL}/api/AD/update-profile`, {
        method: 'PUT', // PUT is standard for updates
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });

      const data = await response.json();
      if (response.ok) {
        Alert.alert('Success', 'Profile updated successfully.');
      } else {
        Alert.alert('Error', data.Message || JSON.stringify(data));
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to update profile.');
    }
  };

  if (loading) return <Text style={{ marginTop: 20, textAlign: 'center' }}>Loading...</Text>;

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-back-ios" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={profile.name}
          onChangeText={text => setProfile(prev => ({ ...prev, name: text }))}
          placeholder="Enter full name"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={profile.email}
          onChangeText={text => setProfile(prev => ({ ...prev, email: text }))}
          keyboardType="email-address"
          placeholder="Enter email"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={profile.ad_password}
          onChangeText={text => setProfile(prev => ({ ...prev, ad_password: text }))}
          secureTextEntry
          placeholder="Leave blank to keep current password"
        />

        <Text style={styles.label}>Institute Name</Text>
        <TextInput
          style={styles.input}
          value={profile.institute_name}
          onChangeText={text => setProfile(prev => ({ ...prev, institute_name: text }))}
          placeholder="Enter institute name"
        />

        <Text style={styles.label}>Institute Address</Text>
        <TextInput
          style={styles.input}
          value={profile.institute_address}
          onChangeText={text => setProfile(prev => ({ ...prev, institute_address: text }))}
          placeholder="Enter institute address"
        />

        <Text style={styles.label}>Institute Representative</Text>
        <TextInput
          style={styles.input}
          value={profile.institute_representative}
          onChangeText={text => setProfile(prev => ({ ...prev, institute_representative: text }))}
          placeholder="Enter representative name"
        />

        <Text style={styles.label}>Institute Designation</Text>
        <TextInput
          style={styles.input}
          value={profile.institute_designation}
          onChangeText={text => setProfile(prev => ({ ...prev, institute_designation: text }))}
          placeholder="Enter designation"
        />

        <TouchableOpacity style={styles.btn} onPress={handleUpdate}>
          <Text style={styles.btnText}>Update Profile</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default AssistantDirectorProfileScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#f5f7fa' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007bff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
  },
  backBtn: {
    padding: 6,
    marginRight: 8,
  },
  headerTitle: { flex: 1, color: '#fff', fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginRight: 30 },
  container: { padding: 16 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 12, color: '#333' },
  input: { 
    borderWidth: 1, 
    borderColor: '#ccc', 
    borderRadius: 10, 
    padding: 12, 
    marginTop: 4, 
    backgroundColor: '#fff' 
  },
  btn: { 
    backgroundColor: '#007bff', 
    marginTop: 24, 
    paddingVertical: 14, 
    borderRadius: 10, 
    alignItems: 'center', 
    shadowColor: '#007bff',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
