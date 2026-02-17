import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Image,
  Alert, ScrollView, Platform, KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { widthPercentageToDP as wp, heightPercentageToDP as hp }
from 'react-native-responsive-screen';

import BASE_URL from '../../components/Config';

const CompanySignupScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [focalPerson, setFocalPerson] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [logoUri, setLogoUri] = useState(null);

  const pickImage = async () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.7, selectionLimit: 1 },
      (response) => {
        if (response.didCancel) return;
        if (response.assets && response.assets.length > 0) {
          setLogoUri(response.assets[0].uri);
        }
      }
    );
  };

  const validateAndSubmit = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill all required fields.');
      return;
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      Alert.alert('Error', 'Invalid email format.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    try {
      const formData = new FormData();

      formData.append('Name', name.trim());
      formData.append('FocalPerson', focalPerson.trim() || 'N/A');
      formData.append('Email', email.trim());
      formData.append('Password', password.trim());
      formData.append('Address', address.trim() || 'N/A');

      if (logoUri) {
        const filename = logoUri.split('/').pop();
        const ext = filename.split('.').pop();
        const mimeType = `image/${ext}`;

        formData.append('file', {
          uri: logoUri,
          name: filename,
          type: mimeType,
        });
      }

      const response = await fetch(`${BASE_URL}/api/auth/companysignup`, {
      //  const response = await fetch('http://10.0.2.2/ILOMSAppWebApi/api/auth/companysignup', {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data' },
        body: formData,
      });

      const result = await response.text();

      if (response.ok) {
        Alert.alert('Success', result, [
          { text: 'OK', onPress: () => navigation.navigate('Login') },
        ]);
      } else {
        Alert.alert('Error', result || 'Signup failed');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong during registration.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>Company Sign Up</Text>
          <Text style={styles.subtitle}>Connect and grow</Text>

          {/* Company Name */}
          <View style={styles.inputWrapper}>
            <MaterialIcons name="business" size={20} color="#999" style={styles.leftIcon} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Company Name"
              style={styles.input}
              placeholderTextColor="#999"
            />
          </View>

          {/* Focal Person */}
          <View style={styles.inputWrapper}>
            <MaterialIcons name="person" size={20} color="#999" style={styles.leftIcon} />
            <TextInput
              value={focalPerson}
              onChangeText={setFocalPerson}
              placeholder="Focal Person"
              style={styles.input}
              placeholderTextColor="#999"
            />
          </View>

          {/* Email */}
          <View style={styles.inputWrapper}>
            <MaterialIcons name="email" size={20} color="#999" style={styles.leftIcon} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              placeholderTextColor="#999"
            />
          </View>

          {/* Address */}
          <View style={styles.inputWrapper}>
            <MaterialIcons name="location-on" size={20} color="#999" style={styles.leftIcon} />
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Address"
              style={styles.input}
              placeholderTextColor="#999"
            />
          </View>

          {/* Password */}
          <View style={styles.inputWrapper}>
            <MaterialIcons name="lock" size={20} color="#999" style={styles.leftIcon} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              secureTextEntry
              style={styles.input}
              placeholderTextColor="#999"
            />
          </View>

          {/* Confirm Password */}
          <View style={styles.inputWrapper}>
            <MaterialIcons name="lock-outline" size={20} color="#999" style={styles.leftIcon} />
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm Password"
              secureTextEntry
              style={styles.input}
              placeholderTextColor="#999"
            />
          </View>

          {/* Logo Upload */}
          <TouchableOpacity onPress={pickImage} style={styles.logoContainer}>
            <Image
              source={logoUri ? { uri: logoUri } : require('../../assets/images/Upload.png')}
              style={styles.logo}
            />
          </TouchableOpacity>
          <Text style={styles.uploadText}>Upload Company Logo</Text>

          {/* Sign Up Button */}
          <TouchableOpacity onPress={validateAndSubmit} style={styles.signupBtn}>
            <Text style={styles.signupBtnText}>Sign Up</Text>
          </TouchableOpacity>

          <View style={styles.row}>
            <Text style={styles.signinText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.signinLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  flex: { flex: 1 },
  container: {
    paddingHorizontal: wp('6%'),
    paddingTop: hp('4%'),
    paddingBottom: hp('3%'),
  },
  title: {
    fontSize: hp('3%'),
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000',
  },
  subtitle: {
    fontSize: hp('2%'),
    color: '#777',
    textAlign: 'center',
    marginBottom: hp('3%'),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: wp('2%'),
    height: hp('6.5%'),
    paddingHorizontal: wp('3%'),
    marginBottom: hp('1.5%'),
  },
  input: {
    flex: 1,
    fontSize: hp('2%'),
    color: '#000',
  },
  leftIcon: {
    marginRight: wp('2%'),
  },
  logoContainer: {
    alignSelf: 'center',
    marginVertical: hp('2%'),
  },
  logo: {
    width: wp('18%'),
    height: wp('18%'),
    borderRadius: wp('2.5%'),
  },
  uploadText: {
    textAlign: 'center',
    fontSize: hp('1.8%'),
    color: '#666',
  },
  signupBtn: {
    backgroundColor: '#4AE9C8',
    height: hp('6.5%'),
    borderRadius: wp('2%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp('2.5%'),
  },
  signupBtnText: {
    color: '#000',
    fontSize: hp('2.2%'),
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: hp('2%'),
  },
  signinText: {
    fontSize: hp('1.8%'),
    color: '#000',
  },
  signinLink: {
    color: '#4AE9C8',
    fontWeight: '600',
    fontSize: hp('1.8%'),
  },
});

export default CompanySignupScreen;
