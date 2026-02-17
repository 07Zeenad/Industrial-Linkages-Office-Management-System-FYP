import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import BASE_URL from '../components/Config';

const OtpVerificationScreen = ({ route, navigation }) => {
  const { Email, role } = route.params; // backend sends Email & role
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef([]);

  // ✅ Handle OTP input typing
  const handleChange = (text, index) => {
    if (/^\d?$/.test(text)) {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);

      if (text && index < 5) inputsRef.current[index + 1].focus();
      if (!text && index > 0) inputsRef.current[index - 1].focus();

      if (index === 5 && text) {
        setTimeout(() => verifyOtp(newOtp.join('')), 200);
      }
    }
  };

  // ✅ Verify OTP and handle login redirect
  const verifyOtp = async (manualOtp = null) => {
    const fullOtp = manualOtp || otp.join('');
    if (fullOtp.length < 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Email, OTP: fullOtp }),
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : null;

      if (!response.ok || !data) {
        throw new Error(data?.message || 'OTP verification failed');
      }

      // ✅ Save user info
      await AsyncStorage.setItem('userData', JSON.stringify(data));
      await AsyncStorage.setItem('userRole', data.role?.toString() || '');

      // ✅ Save specific IDs for later API use
      if (data.role === 0 && data.Reg_No) {
        await AsyncStorage.setItem('studentId', data.Reg_No?.toString());
      } else if (data.role === 1 && data.c_id) {
        await AsyncStorage.setItem('companyId', data.c_id?.toString());
      }

      console.log('✅ OTP Verified & Saved:', data);

      // ✅ Navigate according to role
      if (data.role === 0) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'StudentHomeScreen', params: { user: data } }],
        });
      } else if (data.role === 1) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'CompanyHomeScreen',
              params: { user: data, companyId: data.c_id },
            },
          ],
        });
      } else {
        Alert.alert('Error', 'Unknown role received from server.');
      }
    } catch (err) {
      console.log('❌ Error:', err);
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.headerText}>
        📩 An OTP has been sent to <Text style={styles.bold}>{Email}</Text>.
        It will expire in <Text style={styles.bold}>5 minutes</Text>.
      </Text>

      <View style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputsRef.current[index] = ref)}
            style={[styles.otpBox, digit ? { borderColor: '#2CCFA7' } : null]}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
            autoFocus={index === 0}
            returnKeyType="next"
          />
        ))}
      </View>

      <TouchableOpacity
        onPress={() => verifyOtp()}
        style={[styles.button, loading && styles.disabledBtn]}
        disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Verify OTP</Text>
        )}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

export default OtpVerificationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp('6%'),
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  headerText: {
    fontSize: hp('2.2%'),
    textAlign: 'center',
    marginBottom: hp('5%'),
    color: '#333',
  },
  bold: {
    fontWeight: 'bold',
    color: '#2CCFA7',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp('4%'),
  },
  otpBox: {
    width: wp('12%'),
    height: hp('6%'),
    borderWidth: 1,
    borderColor: '#4AE9C8',
    borderRadius: wp('2%'),
    textAlign: 'center',
    fontSize: hp('2.5%'),
    color: '#000',
    backgroundColor: '#F0FAF8',
  },
  button: {
    backgroundColor: '#4AE9C8',
    paddingVertical: hp('1.8%'),
    borderRadius: wp('2%'),
    alignItems: 'center',
  },
  disabledBtn: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: hp('2.2%'),
    fontWeight: '600',
  },
});
