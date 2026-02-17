// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TextInput,
//   TouchableOpacity,
//   KeyboardAvoidingView,
//   Platform,
//   ActivityIndicator,
//   Alert,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
// import BASE_URL from '../components/Config'

// // const BASE_URL = 'http://10.0.2.2/ILOMSAppWebApi';
// // const BASE_URL = 'http://192.168.100.21/ILOMSAppWebApi';

// const LoginScreen = ({ navigation }) => {
//   const [id, setId] = useState('');
//   const [password, setPassword] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [secureTextEntry, setSecureTextEntry] = useState(true);

//   const handleLogin = async () => {
//     if (!id || !password) {
//       Alert.alert('Error', 'Please enter both ID and password');
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await fetch(`${BASE_URL}/api/auth/login`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           LoginId: id.trim(),
//           LoginPassword: password.trim(),
//         }),
//       });

//       const text = await response.text();
//       const data = text ? JSON.parse(text) : null;
//       console.log('LOGIN RESPONSE:', data);

//       if (!response.ok || !data) {
//         throw new Error(data?.message || 'Login failed.');
//       }

//       // 🔹 Case 1: OTP sent (Unverified user)
//       if (
//         data.message === 'OTP sent to your email' ||
//         data.is_otp_verified === false ||
//         data.is_otp_verified === 0
//       ) {
//         Alert.alert('OTP Sent', 'Please check your email to verify your account.');
//         navigation.navigate('OtpVerificationScreen', {
//           loginId: id.trim(),
//           role: data.role,
//           email: data.Email,
//         });
//         return;
//       }

//       // 🔹 Case 2: Login successful
//       if (data.message === 'Login successful') {
//         await AsyncStorage.setItem('userData', JSON.stringify(data));
//         await AsyncStorage.setItem('userRole', data.role.toString());

//         switch (data.role) {
//           case 0:
//             await AsyncStorage.setItem('studentId', data.Reg_No?.toString() || '');
//             navigation.replace('StudentHomeScreen', { user: data , regNo: data.Reg_No});
//             break;
//           case 1:
//             const companyId = data.c_id?.toString() || '';
//             await AsyncStorage.setItem('companyId', companyId);
//             navigation.replace('CompanyHomeScreen', { user: data, companyId });
//             break;
//           case 2:
//             // await AsyncStorage.setItem('adId', data.ad_id?.toString() || '');
//             await AsyncStorage.setItem("adUserId", data.user_id.toString());

//             navigation.replace('AssistantDirectorHomeScreen', { user: data });
//             break;
//           case 3:
//             await AsyncStorage.setItem('adminId', data.admin_id?.toString() || '');
//             navigation.replace('AdminHomeScreen', { user: data });
//             break;
//           default:
//             throw new Error('Unknown user role.');
//         }
//       } else {
//         throw new Error(data?.message || 'Login failed.');
//       }
//     } catch (error) {
//       console.error('Login Error:', error.message);
//       Alert.alert('Login Failed', error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//         style={styles.flex}>
//         <View style={styles.container}>
//           <View style={styles.header}>
//             <Text style={styles.title}>Sign In</Text>
//             <Text style={styles.subtitle}>Unlock great opportunities</Text>
//           </View>

//           {/* 🔹 ID Input */}
//           <View style={styles.inputWrapper}>
//             <MaterialCommunityIcons
//               name="email"
//               size={hp('2.5%')}
//               color="#666"
//               style={styles.icon}
//             />
//             <TextInput
//               value={id}
//               onChangeText={setId}
//               placeholder="Enter your ID"
//               placeholderTextColor="#999"
//               style={styles.input}
//               autoCapitalize="none"
//               editable={!loading}
//             />
//           </View>

//           {/* 🔹 Password Input */}
//           <View style={styles.inputWrapper}>
//             <MaterialIcons
//               name="lock"
//               size={hp('2.5%')}
//               color="#666"
//               style={styles.icon}
//             />
//             <TextInput
//               value={password}
//               onChangeText={setPassword}
//               placeholder="Enter your Password"
//               placeholderTextColor="#999"
//               style={styles.input}
//               secureTextEntry={secureTextEntry}
//               editable={!loading}
//             />
//             <TouchableOpacity
//               onPress={() => setSecureTextEntry(!secureTextEntry)}
//               style={styles.eyeIcon}>
//               <MaterialIcons
//                 name={secureTextEntry ? 'visibility-off' : 'visibility'}
//                 size={hp('2.5%')}
//                 color="#666"
//               />
//             </TouchableOpacity>
//           </View>

//           {/* 🔹 Login Button */}
//           <TouchableOpacity
//             style={[styles.signinbtn, loading && styles.disabledBtn]}
//             onPress={handleLogin}
//             disabled={loading}>
//             {loading ? (
//               <ActivityIndicator color="#fff" />
//             ) : (
//               <Text style={styles.signinText}>Sign In</Text>
//             )}
//           </TouchableOpacity>

//           {/* 🔹 Signup Link */}
//           <View style={[styles.row, styles.signupbtn]}>
//             <Text style={styles.signupText}>New Company? </Text>
//             <TouchableOpacity
//               onPress={() => navigation.navigate('CompanySignup')}
//               disabled={loading}>
//               <Text style={styles.signupLink}>Sign Up</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// };

// export default LoginScreen;

// const styles = StyleSheet.create({
//   safeArea: { flex: 1, backgroundColor: '#fff' },
//   flex: { flex: 1 },
//   container: { flex: 1, paddingHorizontal: wp('6%'), paddingTop: hp('5%') },
//   header: { alignItems: 'center', marginBottom: hp('10%'), marginTop: hp('5%') },
//   title: { fontSize: hp('4%'), fontWeight: 'bold', color: '#333', marginBottom: hp('1%') },
//   subtitle: { fontSize: hp('2.2%'), color: '#666' },
//   inputWrapper: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#F5F5F5',
//     borderRadius: wp('1.5%'),
//     marginBottom: hp('2%'),
//     height: hp('6%'),
//     width: '100%',
//     paddingHorizontal: wp('3%'),
//   },
//   icon: { marginRight: wp('2%') },
//   input: { flex: 1, fontSize: hp('2%'), color: '#000' },
//   eyeIcon: { padding: wp('1%') },
//   signinbtn: {
//     backgroundColor: '#4AE9C8',
//     height: hp('6%'),
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderRadius: wp('1.5%'),
//     marginBottom: hp('3%'),
//   },
//   disabledBtn: { opacity: 0.7 },
//   signinText: { fontSize: hp('2.2%'), color: 'white', fontWeight: '600' },
//   row: { flexDirection: 'row', justifyContent: 'center' },
//   signupbtn: { marginTop: hp('1%') },
//   signupText: { fontSize: hp('2%'), color: '#666' },
//   signupLink: { color: '#4AE9C8', fontSize: hp('2%'), fontWeight: '500' },
// });

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import BASE_URL from '../components/Config';

const LoginScreen = ({ navigation }) => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [secureTextEntry, setSecureTextEntry] = useState(true);

  const handleLogin = async () => {
    if (!id || !password) {
      Alert.alert('Error', 'Please enter both ID and password');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          LoginId: id.trim(),
          LoginPassword: password.trim(),
        }),
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : null;
      console.log('LOGIN RESPONSE:', data);

      if (!data) {
        throw new Error('Login failed.');
      }

      // ✅ FIX #1: Pending approval (Company only) - do NOT go to OTP, do NOT login
      // Backend returns: status="PendingApproval"
      if (data?.status === 'PendingApproval') {
        Alert.alert(
          'Pending Approval',
          data?.message || 'Your account is pending approval by Assistant Director.'
        );
        return;
      }

      // If backend sent error with 200 (some APIs do that), handle safely
      if (!response.ok) {
        throw new Error(data?.message || 'Login failed.');
      }

      // 🔹 Case 1: OTP sent (Unverified user)
      // Backend sends: status="OtpSent"
      if (
        data.status === 'OtpSent' ||
        data.message === 'OTP sent to your email' ||
        data.is_otp_verified === false ||
        data.is_otp_verified === 0
      ) {
        Alert.alert('OTP Sent', 'Please check your email to verify your account.');
        navigation.navigate('OtpVerificationScreen', {
          loginId: id.trim(),
          role: data.role,
          email: data.Email,
        });
        return;
      }

      // 🔹 Case 2: Login successful
      if (data.message === 'Login successful' || data.status === 'Success') {
        await AsyncStorage.setItem('userData', JSON.stringify(data));
        await AsyncStorage.setItem('userRole', data.role.toString());

        switch (data.role) {
          case 0:
            await AsyncStorage.setItem('studentId', data.Reg_No?.toString() || '');
            navigation.replace('StudentHomeScreen', { user: data, regNo: data.Reg_No });
            break;

          case 1: {
            const companyId = data.c_id?.toString() || '';
            await AsyncStorage.setItem('companyId', companyId);
            navigation.replace('CompanyHomeScreen', { user: data, companyId });
            break;
          }

          case 2:
            // ✅ FIX #2: store AD user_id for approvals (used in approve-company API)
            if (data.user_id != null) {
              await AsyncStorage.setItem('adUserId', data.user_id.toString());
            }
            navigation.replace('AssistantDirectorHomeScreen', { user: data });
            break;

          case 3:
            await AsyncStorage.setItem('adminId', data.admin_id?.toString() || '');
            navigation.replace('AdminHomeScreen', { user: data });
            break;

          default:
            throw new Error('Unknown user role.');
        }
      } else {
        throw new Error(data?.message || 'Login failed.');
      }
    } catch (error) {
      console.error('Login Error:', error.message);
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Sign In</Text>
            <Text style={styles.subtitle}>Unlock great opportunities</Text>
          </View>

          {/* 🔹 ID Input */}
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons
              name="email"
              size={hp('2.5%')}
              color="#666"
              style={styles.icon}
            />
            <TextInput
              value={id}
              onChangeText={setId}
              placeholder="Enter your ID"
              placeholderTextColor="#999"
              style={styles.input}
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          {/* 🔹 Password Input */}
          <View style={styles.inputWrapper}>
            <MaterialIcons
              name="lock"
              size={hp('2.5%')}
              color="#666"
              style={styles.icon}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your Password"
              placeholderTextColor="#999"
              style={styles.input}
              secureTextEntry={secureTextEntry}
              editable={!loading}
            />
            <TouchableOpacity
              onPress={() => setSecureTextEntry(!secureTextEntry)}
              style={styles.eyeIcon}
            >
              <MaterialIcons
                name={secureTextEntry ? 'visibility-off' : 'visibility'}
                size={hp('2.5%')}
                color="#666"
              />
            </TouchableOpacity>
          </View>

          {/* 🔹 Login Button */}
          <TouchableOpacity
            style={[styles.signinbtn, loading && styles.disabledBtn]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signinText}>Sign In</Text>}
          </TouchableOpacity>

          {/* 🔹 Signup Link */}
          <View style={[styles.row, styles.signupbtn]}>
            <Text style={styles.signupText}>New Company? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('CompanySignup')}
              disabled={loading}
            >
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  flex: { flex: 1 },
  container: { flex: 1, paddingHorizontal: wp('6%'), paddingTop: hp('5%') },
  header: { alignItems: 'center', marginBottom: hp('10%'), marginTop: hp('5%') },
  title: { fontSize: hp('4%'), fontWeight: 'bold', color: '#333', marginBottom: hp('1%') },
  subtitle: { fontSize: hp('2.2%'), color: '#666' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: wp('1.5%'),
    marginBottom: hp('2%'),
    height: hp('6%'),
    width: '100%',
    paddingHorizontal: wp('3%'),
  },
  icon: { marginRight: wp('2%') },
  input: { flex: 1, fontSize: hp('2%'), color: '#000' },
  eyeIcon: { padding: wp('1%') },
  signinbtn: {
    backgroundColor: '#4AE9C8',
    height: hp('6%'),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: wp('1.5%'),
    marginBottom: hp('3%'),
  },
  disabledBtn: { opacity: 0.7 },
  signinText: { fontSize: hp('2.2%'), color: 'white', fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'center' },
  signupbtn: { marginTop: hp('1%') },
  signupText: { fontSize: hp('2%'), color: '#666' },
  signupLink: { color: '#4AE9C8', fontSize: hp('2%'), fontWeight: '500' },
});
