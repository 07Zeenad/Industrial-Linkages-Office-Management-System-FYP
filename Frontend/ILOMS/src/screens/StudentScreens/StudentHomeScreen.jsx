// // ===================== FULL UPDATED FILE ======================

// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   Image,
//   TextInput,
//   ScrollView,
//   Alert,
//   Animated,
//   Easing,
//   Dimensions,
//   Platform,
//   UIManager,
//   LayoutAnimation,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import BASE_URL from '../../components/Config';

// const { width: WINDOW_WIDTH } = Dimensions.get('window');
// const DRAWER_WIDTH = WINDOW_WIDTH * 0.75;

// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// const StudentHomeScreen = ({ navigation, route }) => {

//   const companyId = route?.params?.companyId || null;
//   const [companyFilter, setCompanyFilter] = useState(companyId); 
//   const [search, setSearch] = useState('');
//   const [loading, setLoading] = useState(true);
//   const [studentData, setStudentData] = useState(null);
//   const [internships, setInternships] = useState([]);
//   const [currentTab, setCurrentTab] = useState('Home');
//   const [expandedList, setExpandedList] = useState([]);
//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);

//   const [isEligible, setIsEligible] = useState(true);
//   const [eligibilityMessage, setEligibilityMessage] = useState('');

//   const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

//   const openDrawer = () => {
//     setIsDrawerOpen(true);
//     Animated.timing(translateX, {
//       toValue: 0,
//       duration: 250,
//       easing: Easing.out(Easing.cubic),
//       useNativeDriver: true,
//     }).start();
//   };

//   const closeDrawer = () => {
//     Animated.timing(translateX, {
//       toValue: -DRAWER_WIDTH,
//       duration: 200,
//       easing: Easing.in(Easing.cubic),
//       useNativeDriver: true,
//     }).start(() => setIsDrawerOpen(false));
//   };

//   const confirmLogout = () => {
//     Alert.alert('Logout', 'Are you sure you want to logout?', [
//       { text: 'Cancel', style: 'cancel' },
//       { text: 'Logout', style: 'destructive', onPress: handleLogout },
//     ]);
//   };

//   const handleLogout = async () => {
//     try {
//       await AsyncStorage.multiRemove(['userData', 'studentId', 'userRole']);
//       closeDrawer();
//       navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
//     } catch {
//       Alert.alert('Error', 'Logout failed. Try again.');
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, [companyFilter]);

//   const fetchData = async () => {
//     try {
//       const storedUser = await AsyncStorage.getItem('userData');
//       const user = storedUser ? JSON.parse(storedUser) : null;

//       if (!user?.Reg_No) {
//         Alert.alert('Error', 'Student registration number not found.');
//         return;
//       }

//       setStudentData(user);

//       const response = await fetch(`${BASE_URL}/api/student/matched-internships/${user.Reg_No}`);
//       const text = await response.text();
//       const data = text ? JSON.parse(text) : null;

//       // Handle eligibility
//       if (data?.IsEligible === false) {
//         setIsEligible(false);
//         setEligibilityMessage(data?.Message || 'You are not eligible for internships.');
//         setInternships([]);
//         return;
//       } else {
//         setIsEligible(true);
//         setEligibilityMessage('');
//       }

//       let fetched = (data?.Internships || []).map(item => {
//         const status = item.deadline && new Date(item.deadline) < new Date() ? 'CLOSED' : 'OPEN';
//         return { ...item, applied: item.AlreadyApplied || false, internshipStatus: status };
//       });

//       if (companyFilter) {
//         fetched = fetched.filter(x => x.c_id == companyFilter);
//       }

//       setInternships(fetched);
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Failed to fetch data.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleExpand = (index) => {
//     LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
//     setExpandedList((prev) => {
//       if (prev.includes(index)) {
//         return prev.filter(i => i !== index);
//       } else {
//         return [...prev, index];
//       }
//     });
//   };

//   const handleApply = (index) => {
//     Alert.alert(
//       'Confirm Application',
//       'Are you sure you want to apply for this internship?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { text: 'Yes', onPress: () => applyInternship(index) },
//       ]
//     );
//   };

//   const applyInternship = async (index) => {
//     const storedUser = await AsyncStorage.getItem('userData');
//     const user = storedUser ? JSON.parse(storedUser) : null;

//     const internship = internships[index];
//     if (!user?.Reg_No) return;

//     try {
//       const response = await fetch(`${BASE_URL}/api/student/internship/apply`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           Reg_No: user.Reg_No,
//           jobintern_id: internship.jobintern_id
//         }),
//       });

//       const result = await response.json();

//       if (result.Status === 'Success') {
//         const updated = [...internships];
//         updated[index].applied = true;
//         setInternships(updated);
//         Alert.alert('Success', 'You have successfully applied for this internship.');
//       } else {
//         Alert.alert('Error', result.Message || 'Failed to apply.');
//       }
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Something went wrong while applying.');
//     }
//   };

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <Text>Loading...</Text>
//       </View>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {isDrawerOpen && (
//         <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeDrawer} />
//       )}

//       {/* Drawer */}
//       <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
//         <View style={styles.drawerHeader}>
//           <Text style={styles.drawerTitle}>Menu</Text>
//         </View>

//         <TouchableOpacity style={styles.drawerItem}
//           onPress={() => { closeDrawer(); navigation.navigate('StudentPortfolioUpdateScreen'); }}>
//           <Icon name="person" size={22} color="#333" />
//           <Text style={styles.drawerItemText}>My Portfolio</Text>
//         </TouchableOpacity>

//         <TouchableOpacity style={styles.drawerItem}
//           onPress={() => { closeDrawer(); navigation.navigate('StudentChangePasswordScreen'); }}>
//           <Icon name="lock" size={22} color="#333" />
//           <Text style={styles.drawerItemText}>Change Password</Text>
//         </TouchableOpacity>

//         <TouchableOpacity style={styles.drawerItem}
//           onPress={() => { closeDrawer(); navigation.navigate('StudentCertificateScreen'); }}>
//           <Icon name="lock" size={22} color="#333" />
//           <Text style={styles.drawerItemText}>View Certificate</Text>
//         </TouchableOpacity>

//         <View style={styles.drawerDivider} />

//         <TouchableOpacity style={styles.drawerItem} onPress={confirmLogout}>
//           <Icon name="logout" size={22} color="#d9534f" />
//           <Text style={[styles.drawerItemText, { color: '#d9534f' }]}>Logout</Text>
//         </TouchableOpacity>
//       </Animated.View>

//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={openDrawer}>
//           <Icon name="menu" size={28} color="#333" />
//         </TouchableOpacity>
//         <Text style={styles.title}>Student Home</Text>
//         <View style={styles.profileWrapper}>
//           <View style={styles.profilePlaceholder}>
//             <Text style={styles.profileInitial}>
//               {studentData?.FullName ? studentData.FullName.charAt(0).toUpperCase() : 'S'}
//             </Text>
//           </View>
//         </View>
//       </View>

//       {/* Search */}
//       <View style={styles.searchContainer}>
//         <Icon name="search" size={20} color="#999" />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search for internships..."
//           placeholderTextColor="#999"
//           value={search}
//           onChangeText={setSearch}
//         />
//       </View>

//       {/* Internship LIST */}
//       <ScrollView style={styles.container}>
//         {loading ? (
//           <Text style={styles.noInternText}>Loading...</Text>
//         ) : !isEligible ? (
//           <Text style={styles.noInternText}>{eligibilityMessage}</Text>
//         ) : internships.length === 0 ? (
//           <Text style={styles.noInternText}>No internships match your skills or grades.</Text>
//         ) : (
//           internships.map((item, i) => (
//             <View key={i} style={styles.internshipCard}>
//               <View style={styles.companyHeader}>
//                 <Text style={styles.jobTitle}>{item.jobintern_title}</Text>
//                 <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                   {item.CompanyLogo ? (
//                     <Image
//                       source={{ uri: `${BASE_URL}${item.CompanyLogo}` }}
//                       style={styles.companyLogo}
//                     />
//                   ) : (
//                     <View style={styles.companyLogoPlaceholder}>
//                       <Text style={{ color: '#fff', fontWeight: 'bold' }}>
//                         {item.CompanyName?.charAt(0) || 'C'}
//                       </Text>
//                     </View>
//                   )}
//                   <TouchableOpacity onPress={() => toggleExpand(i)}>
//                     <Icon
//                       name={expandedList.includes(i) ? 'expand-less' : 'expand-more'}
//                       size={26}
//                       color="#007bff"
//                       style={{ marginLeft: 8 }}
//                     />
//                   </TouchableOpacity>
//                 </View>
//               </View>

//               <View style={styles.statusRow}>
//                 <Text style={{color : 'blue' , fontWeight : 'bold'}}>Internship Status : </Text>
//                 <Text style={{color : 'red' }}>{item.internshipStatus}</Text>
//               </View>

//               {expandedList.includes(i) && (
//                 <View style={styles.expandedContent}>
//                   <Text style={styles.detailText}>
//                     <Text style={styles.label}>📝 Duration:</Text> {item.estimated_duration_weeks}
//                   </Text>
//                   <Text style={styles.detailText}>
//                     <Text style={styles.label}>📝 Description:</Text> {item.job_description}
//                   </Text>
//                   <Text style={styles.detailText}>
//                     <Text style={styles.label}>🎯 Skills:</Text> {item.MatchedSkills?.join(', ') || 'None'}
//                   </Text>
//                   <Text style={styles.detailText}>
//                     <Text style={styles.label}>📚 Courses:</Text>{' '}
//                     {item.MatchedCourses?.length
//                       ? item.MatchedCourses.map(c => `${c.Course_Desc} (${c.Required_Grade})`).join(', ')
//                       : 'None'}
//                   </Text>
//                   <Text style={styles.detailText}>
//                     <Text style={styles.label}>⏰ Deadline:</Text>{' '}
//                     {item.deadline ? new Date(item.deadline).toLocaleDateString() : 'N/A'}
//                   </Text>

//                   <TouchableOpacity
//                     style={[
//                       styles.applyBtn,
//                       (item.applied || item.completion_status === 'ongoing' || item.completion_status === 'completed') 
//                         ? { backgroundColor: '#aaa' } 
//                         : {}
//                     ]}
//                    disabled={
//     item.applied || 
//     item.completion_status === 'ongoing' || 
//     item.completion_status === 'completed' || 
//     item.internshipStatus === 'CLOSED'
// }
//  onPress={() => handleApply(i)}
//                   >
//                     <Text style={styles.btnText}>
//                {item.applied
//     ? 'Applied'
//     : item.completion_status === 'ongoing'
//     ? 'Ongoing Internship'
//     : item.completion_status === 'completed'
//     ? 'Completed Internship'
//     : item.internshipStatus === 'CLOSED'
//     ? 'Closed'
//     : 'Apply Now'}

//                     </Text>
//                   </TouchableOpacity>

//                 </View>
//               )}
//             </View>
//           ))
//         )}
//       </ScrollView>

//       <View style={styles.navbar}>
//         {[
//           { icon: 'home', text: 'Home', route: 'StudentHomeScreen' },
//           { icon: 'school', text: 'Companies', route: 'CompaniesShowStdSide' },
//           { icon: 'notifications', text: 'Notifications', route: 'StudentCompanyNotifications' },
//         ].map((tab, i) => (
//           <TouchableOpacity
//             key={i}
//             style={styles.navItem}
//             onPress={() => {
//               setCurrentTab(tab.text);
//               if (tab.text === 'Home') setCompanyFilter(null);
//               navigation.navigate(tab.route);
//             }}
//           >
//             <Icon
//               name={tab.icon}
//               size={26}
//               color={currentTab === tab.text ? '#007bff' : '#999'}
//             />
//             <Text
//               style={[
//                 styles.navText,
//                 { color: currentTab === tab.text ? '#007bff' : '#999' },
//               ]}
//             >
//               {tab.text}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </View>
//     </SafeAreaView>
//   );
// };

// export default StudentHomeScreen;

// // ================= STYLES =================
// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#fff' },
//   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#00000055', zIndex: 5 },
//   drawer: { position: 'absolute', top: 0, bottom: 0, left: 0, width: DRAWER_WIDTH, backgroundColor: '#fff', zIndex: 6, paddingTop: 40, elevation: 10 },
//   drawerHeader: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
//   drawerTitle: { fontSize: 20, fontWeight: '700' },
//   drawerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, gap: 12 },
//   drawerItemText: { fontSize: 16, color: '#333' },
//   drawerDivider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 6 },
//   header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#ddd', backgroundColor: '#f9f9f9' },
//   title: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center' },
//   profileWrapper: { width: 40, height: 40 },
//   profilePlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4AE9C8', justifyContent: 'center', alignItems: 'center' },
//   profileInitial: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
//   searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', marginHorizontal: 16, marginTop: 12, borderRadius: 25, height: 45, paddingHorizontal: 12 },
//   searchInput: { flex: 1, fontSize: 14, color: '#000' },
//   container: { flex: 1, marginBottom: 70, paddingHorizontal: 16, marginTop: 10 },
//   internshipCard: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginVertical: 6, borderWidth: 1, borderColor: '#ddd', elevation: 2 },
//   companyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
//   companyLogo: { width: 50, height: 50, borderRadius: 8, marginLeft: 10 },
//   companyLogoPlaceholder: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#007bff', justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
//   jobTitle: { fontSize: 16, fontWeight: '700', flex: 1 },
//   expandedContent: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8 },
//   detailText: { color: '#444', fontSize: 13, marginVertical: 2 },
//   label: { fontWeight: 'bold', color: '#222' },
//   applyBtn: { backgroundColor: '#28a745', paddingVertical: 10, borderRadius: 6, alignItems: 'center', marginTop: 10 },
//   btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
//   statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
//   statusLabel: { fontWeight: 'bold', color: '#222', fontSize: 14, marginRight: 6 },
//   statusText: { color: '#007bff', fontWeight: 'bold', fontSize: 14 },
//   durationText: { color: '#555', fontSize: 13, fontStyle: 'italic' },
//   noInternText: { textAlign: 'center', color: '#999', marginTop: 20 },
//   navbar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', height: 65, backgroundColor: '#f1f1f1', borderTopWidth: 1, borderTopColor: '#ddd', position: 'absolute', bottom: 0, left: 0, right: 0 },
//   navItem: { alignItems: 'center' },
//   navText: { fontSize: 12, marginTop: 3, color: '#333' },
// });



// ===================== FULL UPDATED FILE ======================

// import React, { useState, useEffect, useRef, useMemo } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   Image,
//   TextInput,
//   ScrollView,
//   Alert,
//   Animated,
//   Easing,
//   Dimensions,
//   Platform,
//   UIManager,
//   LayoutAnimation,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import BASE_URL from '../../components/Config';

// const { width: WINDOW_WIDTH } = Dimensions.get('window');
// const DRAWER_WIDTH = WINDOW_WIDTH * 0.75;

// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// const StudentHomeScreen = ({ navigation, route }) => {
//   const companyId = route?.params?.companyId || null;

//   // NOTE: Your matched internships response doesn't include c_id in item,
//   // so "companyFilter by id" can break. We keep it but only apply if item has company id.
//   const [companyFilter, setCompanyFilter] = useState(companyId);

//   const [search, setSearch] = useState('');
//   const [loading, setLoading] = useState(true);

//   const [studentData, setStudentData] = useState(null);
//   const [internships, setInternships] = useState([]);
//   const [currentTab, setCurrentTab] = useState('Home');

//   const [expandedList, setExpandedList] = useState([]);
//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);

//   const [isEligible, setIsEligible] = useState(true);
//   const [eligibilityMessage, setEligibilityMessage] = useState('');

//   // ✅ NEW: Risk + semester + internship state flags
//   const [riskAlert, setRiskAlert] = useState(null); // {Show, Title, Message, Severity}
//   const [semesterNo, setSemesterNo] = useState(null);
//   const [hasOngoingOrCompleted, setHasOngoingOrCompleted] = useState(false);

//   const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

//   const openDrawer = () => {
//     setIsDrawerOpen(true);
//     Animated.timing(translateX, {
//       toValue: 0,
//       duration: 250,
//       easing: Easing.out(Easing.cubic),
//       useNativeDriver: true,
//     }).start();
//   };

//   const closeDrawer = () => {
//     Animated.timing(translateX, {
//       toValue: -DRAWER_WIDTH,
//       duration: 200,
//       easing: Easing.in(Easing.cubic),
//       useNativeDriver: true,
//     }).start(() => setIsDrawerOpen(false));
//   };

//   const confirmLogout = () => {
//     Alert.alert('Logout', 'Are you sure you want to logout?', [
//       { text: 'Cancel', style: 'cancel' },
//       { text: 'Logout', style: 'destructive', onPress: handleLogout },
//     ]);
//   };

//   const handleLogout = async () => {
//     try {
//       await AsyncStorage.multiRemove(['userData', 'studentId', 'userRole']);
//       closeDrawer();
//       navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
//     } catch {
//       Alert.alert('Error', 'Logout failed. Try again.');
//     }
//   };

//   useEffect(() => {
//     fetchData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [companyFilter]);

//   const fetchData = async () => {
//     setLoading(true);
//     try {
//       const storedUser = await AsyncStorage.getItem('userData');
//       const user = storedUser ? JSON.parse(storedUser) : null;

//       if (!user?.Reg_No) {
//         Alert.alert('Error', 'Student registration number not found.');
//         setLoading(false);
//         return;
//       }

//       setStudentData(user);

//       const response = await fetch(`${BASE_URL}/api/student/matched-internships/${user.Reg_No}`);
//       const text = await response.text();
//       const data = text ? JSON.parse(text) : null;

//       // ✅ Pull semester + risk alert + flags from API
//       setSemesterNo(data?.Semester ?? null);
//       setRiskAlert(data?.RiskAlert ?? null);
//       setHasOngoingOrCompleted(!!data?.HasOngoingOrCompleted);

//       // Handle eligibility
//       if (data?.IsEligible === false) {
//         setIsEligible(false);
//         setEligibilityMessage(data?.Message || 'You are not eligible for internships.');
//         setInternships([]);
//         setExpandedList([]);
//         setLoading(false);
//         return;
//       } else {
//         setIsEligible(true);
//         setEligibilityMessage('');
//       }

//       // Normalize internships
//       let fetched = (data?.Internships || []).map(item => {
//         const status = item.deadline && new Date(item.deadline) < new Date() ? 'CLOSED' : 'OPEN';
//         return {
//           ...item,
//           applied: item.AlreadyApplied || false,
//           internshipStatus: status,
//         };
//       });

//       // Optional company filter ONLY if API provides company id
//       if (companyFilter) {
//         fetched = fetched.filter(x => x.c_id == companyFilter || x.c_id === companyFilter);
//       }

//       setInternships(fetched);
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Failed to fetch data.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleExpand = (index) => {
//     LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
//     setExpandedList((prev) => (prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]));
//   };

//   const handleApply = (index) => {
//     Alert.alert('Confirm Application', 'Are you sure you want to apply for this internship?', [
//       { text: 'Cancel', style: 'cancel' },
//       { text: 'Yes', onPress: () => applyInternship(index) },
//     ]);
//   };

//   const applyInternship = async (index) => {
//     const storedUser = await AsyncStorage.getItem('userData');
//     const user = storedUser ? JSON.parse(storedUser) : null;

//     const internship = internships[index];
//     if (!user?.Reg_No) return;

//     try {
//       const response = await fetch(`${BASE_URL}/api/student/internship/apply`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           Reg_No: user.Reg_No,
//           jobintern_id: internship.jobintern_id,
//         }),
//       });

//       const result = await response.json();

//       if (result.Status === 'Success') {
//         const updated = [...internships];
//         updated[index].applied = true;
//         setInternships(updated);

//         // ✅ refresh risk banner and flags after apply
//         fetchData();

//         Alert.alert('Success', 'You have successfully applied for this internship.');
//       } else {
//         Alert.alert('Error', result.Message || 'Failed to apply.');
//       }
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Something went wrong while applying.');
//     }
//   };

//   // ✅ Search filter (client-side)
//   const filteredInternships = useMemo(() => {
//     const q = search.trim().toLowerCase();
//     if (!q) return internships;

//     return internships.filter((item) => {
//       const title = (item.jobintern_title || '').toLowerCase();
//       const company = (item.CompanyName || '').toLowerCase();
//       const skills = (item.MatchedSkills || []).join(',').toLowerCase();
//       return title.includes(q) || company.includes(q) || skills.includes(q);
//     });
//   }, [search, internships]);

//   const getApplyState = (item) => {
//     // ✅ Correct logic:
//     // - If student already has ongoing/completed internship => block ALL apply
//     // - If this internship already applied => block
//     // - If CLOSED => block
//     const isClosed = item.internshipStatus === 'CLOSED';
//     const disabled = item.applied || hasOngoingOrCompleted || isClosed;

//     let label = 'Apply Now';
//     if (item.applied) label = 'Applied';
//     else if (hasOngoingOrCompleted) label = 'Internship Already Active';
//     else if (isClosed) label = 'Closed';

//     return { disabled, label };
//   };

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <Text>Loading...</Text>
//       </View>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {isDrawerOpen && (
//         <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeDrawer} />
//       )}

//       {/* Drawer */}
//       <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
//         <View style={styles.drawerHeader}>
//           <Text style={styles.drawerTitle}>Menu</Text>
//         </View>

//         <TouchableOpacity
//           style={styles.drawerItem}
//           onPress={() => { closeDrawer(); navigation.navigate('StudentPortfolioUpdateScreen'); }}
//         >
//           <Icon name="person" size={22} color="#333" />
//           <Text style={styles.drawerItemText}>My Portfolio</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={styles.drawerItem}
//           onPress={() => { closeDrawer(); navigation.navigate('StudentChangePasswordScreen'); }}
//         >
//           <Icon name="lock" size={22} color="#333" />
//           <Text style={styles.drawerItemText}>Change Password</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={styles.drawerItem}
//           onPress={() => { closeDrawer(); navigation.navigate('StudentCertificateScreen'); }}
//         >
//           <Icon name="workspace-premium" size={22} color="#333" />
//           <Text style={styles.drawerItemText}>View Certificate</Text>
//         </TouchableOpacity>

//         <View style={styles.drawerDivider} />

//         <TouchableOpacity style={styles.drawerItem} onPress={confirmLogout}>
//           <Icon name="logout" size={22} color="#d9534f" />
//           <Text style={[styles.drawerItemText, { color: '#d9534f' }]}>Logout</Text>
//         </TouchableOpacity>
//       </Animated.View>

//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={openDrawer}>
//           <Icon name="menu" size={28} color="#333" />
//         </TouchableOpacity>

//         <Text style={styles.title}>Student Home</Text>

//         <TouchableOpacity onPress={fetchData} style={styles.refreshBtn}>
//           <Icon name="refresh" size={22} color="#111" />
//         </TouchableOpacity>
//       </View>

//       {/* ✅ RISK ALERT BANNER */}
//       {riskAlert?.Show && (
//         <View style={styles.riskBanner}>
//           <View style={{ flex: 1 }}>
//             <Text style={styles.riskTitle}>{riskAlert.Title || "Internship Alert"}</Text>
//             <Text style={styles.riskMsg}>{riskAlert.Message}</Text>
//             <Text style={styles.riskMeta}>Semester: {semesterNo ?? '-'}</Text>
//           </View>

//           <TouchableOpacity
//             onPress={() => setRiskAlert({ ...riskAlert, Show: false })}
//             style={styles.riskClose}
//           >
//             <Icon name="close" size={20} color="#C0392B" />
//           </TouchableOpacity>
//         </View>
//       )}

//       {/* Search */}
//       <View style={styles.searchContainer}>
//         <Icon name="search" size={20} color="#999" />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search for internships..."
//           placeholderTextColor="#999"
//           value={search}
//           onChangeText={setSearch}
//         />
//       </View>

//       {/* Internship LIST */}
//       <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
//         {!isEligible ? (
//           <Text style={styles.noInternText}>{eligibilityMessage}</Text>
//         ) : filteredInternships.length === 0 ? (
//           <Text style={styles.noInternText}>No internships match your search/skills.</Text>
//         ) : (
//           filteredInternships.map((item, i) => {
//             const expanded = expandedList.includes(i);
//             const { disabled, label } = getApplyState(item);

//             return (
//               <View key={`${item.jobintern_id}-${i}`} style={styles.internshipCard}>
//                 <View style={styles.companyHeader}>
//                   <Text style={styles.jobTitle} numberOfLines={2}>{item.jobintern_title}</Text>

//                   <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                     {item.CompanyLogo ? (
//                       <Image
//                         source={{ uri: `${BASE_URL}${String(item.CompanyLogo).replace(/\\/g, "/")}` }}
//                         style={styles.companyLogo}
//                       />
//                     ) : (
//                       <View style={styles.companyLogoPlaceholder}>
//                         <Text style={{ color: '#fff', fontWeight: 'bold' }}>
//                           {item.CompanyName?.charAt(0) || 'C'}
//                         </Text>
//                       </View>
//                     )}

//                     <TouchableOpacity onPress={() => toggleExpand(i)}>
//                       <Icon
//                         name={expanded ? 'expand-less' : 'expand-more'}
//                         size={26}
//                         color="#007bff"
//                         style={{ marginLeft: 8 }}
//                       />
//                     </TouchableOpacity>
//                   </View>
//                 </View>

//                 <View style={styles.statusRow}>
//                   <Text style={styles.statusLabel}>Internship Status:</Text>
//                   <Text style={[styles.statusText, item.internshipStatus === 'CLOSED' && { color: '#C0392B' }]}>
//                     {item.internshipStatus}
//                   </Text>
//                 </View>

//                 {expanded && (
//                   <View style={styles.expandedContent}>
//                     <Text style={styles.detailText}>
//                       <Text style={styles.label}>🏢 Company:</Text> {item.CompanyName || 'N/A'}
//                     </Text>

//                     <Text style={styles.detailText}>
//                       <Text style={styles.label}>📝 Duration:</Text> {item.estimated_duration_weeks || '-'} weeks
//                     </Text>

//                     <Text style={styles.detailText}>
//                       <Text style={styles.label}>📝 Description:</Text> {item.job_description || 'N/A'}
//                     </Text>

//                     <Text style={styles.detailText}>
//                       <Text style={styles.label}>🎯 Skills:</Text> {item.MatchedSkills?.join(', ') || 'None'}
//                     </Text>

//                     <Text style={styles.detailText}>
//                       <Text style={styles.label}>📚 Courses:</Text>{' '}
//                       {item.MatchedCourses?.length
//                         ? item.MatchedCourses.map(c => `${c.Course_Desc} (${c.Required_Grade})`).join(', ')
//                         : 'None'}
//                     </Text>

//                     <Text style={styles.detailText}>
//                       <Text style={styles.label}>⏰ Deadline:</Text>{' '}
//                       {item.deadline ? new Date(item.deadline).toLocaleDateString() : 'N/A'}
//                     </Text>

//                     <TouchableOpacity
//                       style={[
//                         styles.applyBtn,
//                         disabled ? { backgroundColor: '#aaa' } : null,
//                       ]}
//                       disabled={disabled}
//                       onPress={() => handleApply(i)}
//                     >
//                       <Text style={styles.btnText}>{label}</Text>
//                     </TouchableOpacity>
//                   </View>
//                 )}
//               </View>
//             );
//           })
//         )}
//       </ScrollView>

//       {/* Navbar */}
//       <View style={styles.navbar}>
//         {[
//           { icon: 'home', text: 'Home', route: 'StudentHomeScreen' },
//           { icon: 'school', text: 'Companies', route: 'CompaniesShowStdSide' },
//           { icon: 'notifications', text: 'Notifications', route: 'StudentCompanyNotifications' },
//         ].map((tab, i) => (
//           <TouchableOpacity
//             key={i}
//             style={styles.navItem}
//             onPress={() => {
//               setCurrentTab(tab.text);
//               if (tab.text === 'Home') setCompanyFilter(null);
//               navigation.navigate(tab.route);
//             }}
//           >
//             <Icon
//               name={tab.icon}
//               size={26}
//               color={currentTab === tab.text ? '#007bff' : '#999'}
//             />
//             <Text
//               style={[
//                 styles.navText,
//                 { color: currentTab === tab.text ? '#007bff' : '#999' },
//               ]}
//             >
//               {tab.text}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </View>
//     </SafeAreaView>
//   );
// };

// export default StudentHomeScreen;

// // ================= STYLES =================
// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#fff' },
//   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

//   overlay: {
//     position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
//     backgroundColor: '#00000055', zIndex: 5
//   },

//   drawer: {
//     position: 'absolute', top: 0, bottom: 0, left: 0,
//     width: DRAWER_WIDTH, backgroundColor: '#fff', zIndex: 6,
//     paddingTop: 40, elevation: 10
//   },
//   drawerHeader: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
//   drawerTitle: { fontSize: 20, fontWeight: '700' },
//   drawerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, gap: 12 },
//   drawerItemText: { fontSize: 16, color: '#333' },
//   drawerDivider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 6 },

//   header: {
//     flexDirection: 'row', alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16, paddingVertical: 12,
//     borderBottomWidth: 1, borderBottomColor: '#ddd',
//     backgroundColor: '#f9f9f9',
//   },
//   title: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center' },

//   refreshBtn: { padding: 6, borderRadius: 10, backgroundColor: '#F4F6F8' },

//   // ✅ Risk banner
//   riskBanner: {
//     marginHorizontal: 16,
//     marginTop: 10,
//     padding: 12,
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: '#FADBD8',
//     backgroundColor: '#FFF5F5',
//     flexDirection: 'row',
//     gap: 10,
//     alignItems: 'flex-start',
//   },
//   riskTitle: { fontWeight: '900', color: '#C0392B', fontSize: 14 },
//   riskMsg: { color: '#333', fontWeight: '700', marginTop: 4, fontSize: 12, lineHeight: 16 },
//   riskMeta: { marginTop: 6, color: '#777', fontWeight: '800', fontSize: 11 },
//   riskClose: {
//     width: 34, height: 34, borderRadius: 10,
//     alignItems: 'center', justifyContent: 'center',
//     backgroundColor: '#FDEDEC',
//     borderWidth: 1, borderColor: '#FADBD8',
//   },

//   searchContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#F5F5F5',
//     marginHorizontal: 16,
//     marginTop: 12,
//     borderRadius: 25,
//     height: 45,
//     paddingHorizontal: 12,
//   },
//   searchInput: { flex: 1, fontSize: 14, color: '#000' },

//   container: { flex: 1, marginBottom: 70, paddingHorizontal: 16, marginTop: 10 },

//   internshipCard: {
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     padding: 12,
//     marginVertical: 6,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     elevation: 2,
//   },
//   companyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
//   companyLogo: { width: 50, height: 50, borderRadius: 8, marginLeft: 10 },
//   companyLogoPlaceholder: {
//     width: 50, height: 50, borderRadius: 8,
//     backgroundColor: '#007bff', justifyContent: 'center',
//     alignItems: 'center', marginLeft: 10,
//   },

//   jobTitle: { fontSize: 16, fontWeight: '700', flex: 1 },

//   statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
//   statusLabel: { fontWeight: 'bold', color: '#222', fontSize: 14, marginRight: 6 },
//   statusText: { color: '#007bff', fontWeight: 'bold', fontSize: 14 },

//   expandedContent: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8 },
//   detailText: { color: '#444', fontSize: 13, marginVertical: 2 },
//   label: { fontWeight: 'bold', color: '#222' },

//   applyBtn: { backgroundColor: '#28a745', paddingVertical: 10, borderRadius: 6, alignItems: 'center', marginTop: 10 },
//   btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },

//   noInternText: { textAlign: 'center', color: '#999', marginTop: 20 },

//   navbar: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     alignItems: 'center',
//     height: 65,
//     backgroundColor: '#f1f1f1',
//     borderTopWidth: 1,
//     borderTopColor: '#ddd',
//     position: 'absolute',
//     bottom: 0, left: 0, right: 0,
//   },
//   navItem: { alignItems: 'center' },
//   navText: { fontSize: 12, marginTop: 3, color: '#333' },
// });








////////////////////////////////////////


import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  Alert,
  Animated,
  Easing,
  Dimensions,
  Platform,
  UIManager,
  LayoutAnimation,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../../components/Config';

const { width: WINDOW_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = WINDOW_WIDTH * 0.75;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const StudentHomeScreen = ({ navigation, route }) => {
  const companyId = route?.params?.companyId || null;
  const [companyFilter, setCompanyFilter] = useState(companyId);

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [studentData, setStudentData] = useState(null);
  const [internships, setInternships] = useState([]);
  const [currentTab, setCurrentTab] = useState('Home');

  const [expandedList, setExpandedList] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [isEligible, setIsEligible] = useState(true);
  const [eligibilityMessage, setEligibilityMessage] = useState('');

  // ✅ Existing flags
  const [riskAlert, setRiskAlert] = useState(null);
  const [semesterNo, setSemesterNo] = useState(null);
  const [hasOngoingOrCompleted, setHasOngoingOrCompleted] = useState(false);

  // ✅ NEW: Slots cache per internship
  // slotsById[jobintern_id] = { requiredTotal, hiredTotal, remaining, isFull }
  const [slotsById, setSlotsById] = useState({});
  const [slotsLoadingById, setSlotsLoadingById] = useState({});

  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  const openDrawer = () => {
    setIsDrawerOpen(true);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(translateX, {
      toValue: -DRAWER_WIDTH,
      duration: 200,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => setIsDrawerOpen(false));
  };

  const confirmLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: handleLogout },
    ]);
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['userData', 'studentId', 'userRole']);
      closeDrawer();
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch {
      Alert.alert('Error', 'Logout failed. Try again.');
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user?.Reg_No) {
        Alert.alert('Error', 'Student registration number not found.');
        setLoading(false);
        return;
      }

      setStudentData(user);

      const response = await fetch(`${BASE_URL}/api/student/matched-internships/${user.Reg_No}`);
      const text = await response.text();
      const data = text ? JSON.parse(text) : null;

      setSemesterNo(data?.Semester ?? null);
      setRiskAlert(data?.RiskAlert ?? null);
      setHasOngoingOrCompleted(!!data?.HasOngoingOrCompleted);

      if (data?.IsEligible === false) {
        setIsEligible(false);
        setEligibilityMessage(data?.Message || 'You are not eligible for internships.');
        setInternships([]);
        setExpandedList([]);
        setLoading(false);
        return;
      } else {
        setIsEligible(true);
        setEligibilityMessage('');
      }

      let fetched = (data?.Internships || []).map(item => {
        const status = item.deadline && new Date(item.deadline) < new Date() ? 'CLOSED' : 'OPEN';
        return {
          ...item,
          applied: item.AlreadyApplied || false,
          internshipStatus: status,
        };
      });

      if (companyFilter) {
        fetched = fetched.filter(x => x.c_id == companyFilter || x.c_id === companyFilter);
      }

      setInternships(fetched);

      // ✅ optional: clear slots cache when list refreshed (prevents stale remaining)
      setSlotsById({});
      setSlotsLoadingById({});
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to fetch data.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ NEW: fetch slots for a specific internship (cached)
  const fetchSlotsForInternship = useCallback(async (jobintern_id) => {
    if (!jobintern_id) return;

    // If already loading, skip
    setSlotsLoadingById(prev => {
      if (prev[jobintern_id]) return prev;
      return { ...prev, [jobintern_id]: true };
    });

    try {
      const res = await fetch(`${BASE_URL}/api/student/internship/slots/${jobintern_id}`);
      const txt = await res.text();
      const data = txt ? JSON.parse(txt) : null;

      if (!res.ok || !data || data.Status !== 'Success') {
        // If slots API fails, assume not full (don’t break UI)
        setSlotsById(prev => ({
          ...prev,
          [jobintern_id]: { requiredTotal: 0, hiredTotal: 0, remaining: 0, isFull: false, _error: true },
        }));
        return;
      }

      setSlotsById(prev => ({
        ...prev,
        [jobintern_id]: {
          requiredTotal: data.requiredTotal ?? 0,
          hiredTotal: data.hiredTotal ?? 0,
          remaining: data.remaining ?? 0,
          isFull: !!data.isFull,
        },
      }));
    } catch {
      setSlotsById(prev => ({
        ...prev,
        [jobintern_id]: { requiredTotal: 0, hiredTotal: 0, remaining: 0, isFull: false, _error: true },
      }));
    } finally {
      setSlotsLoadingById(prev => ({ ...prev, [jobintern_id]: false }));
    }
  }, []);

  const toggleExpand = (index) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    setExpandedList((prev) => {
      const isOpen = prev.includes(index);
      const next = isOpen ? prev.filter(i => i !== index) : [...prev, index];

      // ✅ When expanding, load slots for that internship
      if (!isOpen) {
        const item = internships[index];
        if (item?.jobintern_id) {
          fetchSlotsForInternship(item.jobintern_id);
        }
      }
      return next;
    });
  };

  const handleApply = (index) => {
    Alert.alert('Confirm Application', 'Are you sure you want to apply for this internship?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes', onPress: () => applyInternship(index) },
    ]);
  };

  const applyInternship = async (index) => {
    const storedUser = await AsyncStorage.getItem('userData');
    const user = storedUser ? JSON.parse(storedUser) : null;

    const internship = internships[index];
    if (!user?.Reg_No) return;

    // ✅ Extra safety: if slots already known full, stop here
    const slotInfo = slotsById[internship.jobintern_id];
    if (slotInfo?.isFull) {
      Alert.alert('Full', 'This internship is full. Applications are closed.');
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/student/internship/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Reg_No: user.Reg_No,
          jobintern_id: internship.jobintern_id,
        }),
      });

      const resultText = await response.text();
      const result = resultText ? JSON.parse(resultText) : null;

      if (result?.Status === 'Success') {
        const updated = [...internships];
        updated[index].applied = true;
        setInternships(updated);

        // ✅ refresh slots + risk banner and flags after apply
        fetchSlotsForInternship(internship.jobintern_id);
        fetchData();

        Alert.alert('Success', 'You have successfully applied for this internship.');
      } else {
        // ✅ Slot-full special handling
        if (result?.Code === 'SLOTS_FULL') {
          Alert.alert('Full', result?.Message || 'This internship is full. Applications are closed.');
          fetchSlotsForInternship(internship.jobintern_id);
          return;
        }

        Alert.alert('Error', result?.Message || 'Failed to apply.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong while applying.');
    }
  };

  const filteredInternships = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return internships;

    return internships.filter((item) => {
      const title = (item.jobintern_title || '').toLowerCase();
      const company = (item.CompanyName || '').toLowerCase();
      const skills = (item.MatchedSkills || []).join(',').toLowerCase();
      return title.includes(q) || company.includes(q) || skills.includes(q);
    });
  }, [search, internships]);

  // ✅ UPDATED: Apply state now includes slots-full
  const getApplyState = (item) => {
    const isClosed = item.internshipStatus === 'CLOSED';
    const slotInfo = slotsById[item.jobintern_id];
    const slotsLoading = !!slotsLoadingById[item.jobintern_id];
    const isFull = !!slotInfo?.isFull;

    // Disable if:
    // applied OR ongoing/completed OR closed OR slots full OR slots still loading (optional)
    const disabled = item.applied || hasOngoingOrCompleted || isClosed || isFull || slotsLoading;

    let label = 'Apply Now';
    if (item.applied) label = 'Applied';
    else if (hasOngoingOrCompleted) label = 'Internship Already Active';
    else if (isClosed) label = 'Closed';
    else if (slotsLoading) label = 'Checking Slots...';
    else if (isFull) label = 'Full';

    return { disabled, label, slotInfo, slotsLoading };
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper}>
      {isDrawerOpen && (
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeDrawer} />
      )}

      {/* Drawer */}
      <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
        <View style={styles.drawerHeader}>
          <Text style={styles.drawerTitle}>Menu</Text>
        </View>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => { closeDrawer(); navigation.navigate('StudentPortfolioUpdateScreen'); }}
        >
          <Icon name="person" size={22} color="#333" />
          <Text style={styles.drawerItemText}>My Portfolio</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => { closeDrawer(); navigation.navigate('StudentChangePasswordScreen'); }}
        >
          <Icon name="lock" size={22} color="#333" />
          <Text style={styles.drawerItemText}>Change Password</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => { closeDrawer(); navigation.navigate('StudentCertificateScreen'); }}
        >
          <Icon name="workspace-premium" size={22} color="#333" />
          <Text style={styles.drawerItemText}>View Certificate</Text>
        </TouchableOpacity>

        <View style={styles.drawerDivider} />

        <TouchableOpacity style={styles.drawerItem} onPress={confirmLogout}>
          <Icon name="logout" size={22} color="#d9534f" />
          <Text style={[styles.drawerItemText, { color: '#d9534f' }]}>Logout</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={openDrawer}>
          <Icon name="menu" size={28} color="#333" />
        </TouchableOpacity>

        <Text style={styles.title}>Student Home</Text>

        <TouchableOpacity onPress={fetchData} style={styles.refreshBtn}>
          <Icon name="refresh" size={22} color="#111" />
        </TouchableOpacity>
      </View>

      {/* Risk Banner */}
      {riskAlert?.Show && (
        <View style={styles.riskBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.riskTitle}>{riskAlert.Title || "Internship Alert"}</Text>
            <Text style={styles.riskMsg}>{riskAlert.Message}</Text>
            <Text style={styles.riskMeta}>Semester: {semesterNo ?? '-'}</Text>
          </View>

          <TouchableOpacity
            onPress={() => setRiskAlert({ ...riskAlert, Show: false })}
            style={styles.riskClose}
          >
            <Icon name="close" size={20} color="#C0392B" />
          </TouchableOpacity>
        </View>
      )}

      {/* Search */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for internships..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Internship LIST */}
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {!isEligible ? (
          <Text style={styles.noInternText}>{eligibilityMessage}</Text>
        ) : filteredInternships.length === 0 ? (
          <Text style={styles.noInternText}>No internships match your search/skills.</Text>
        ) : (
          filteredInternships.map((item, i) => {
            const expanded = expandedList.includes(i);
            const { disabled, label, slotInfo, slotsLoading } = getApplyState(item);

            const showSlotLine = expanded; // show slots only when expanded

            return (
              <View key={`${item.jobintern_id}-${i}`} style={styles.internshipCard}>
                <View style={styles.companyHeader}>
                  <Text style={styles.jobTitle} numberOfLines={2}>{item.jobintern_title}</Text>

                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {item.CompanyLogo ? (
                      <Image
                        source={{ uri: `${BASE_URL}${String(item.CompanyLogo).replace(/\\/g, "/")}` }}
                        style={styles.companyLogo}
                      />
                    ) : (
                      <View style={styles.companyLogoPlaceholder}>
                        <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                          {item.CompanyName?.charAt(0) || 'C'}
                        </Text>
                      </View>
                    )}

                    <TouchableOpacity onPress={() => toggleExpand(i)}>
                      <Icon
                        name={expanded ? 'expand-less' : 'expand-more'}
                        size={26}
                        color="#007bff"
                        style={{ marginLeft: 8 }}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Internship Status:</Text>
                  <Text style={[styles.statusText, item.internshipStatus === 'CLOSED' && { color: '#C0392B' }]}>
                    {item.internshipStatus}
                  </Text>
                </View>

                {expanded && (
                  <View style={styles.expandedContent}>
                    <Text style={styles.detailText}>
                      <Text style={styles.label}>🏢 Company:</Text> {item.CompanyName || 'N/A'}
                    </Text>

                    <Text style={styles.detailText}>
                      <Text style={styles.label}>📝 Duration:</Text> {item.estimated_duration_weeks || '-'} weeks
                    </Text>

                    <Text style={styles.detailText}>
                      <Text style={styles.label}>📝 Description:</Text> {item.job_description || 'N/A'}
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

                    {/* ✅ Slots line (Remaining) */}
                    {showSlotLine && (
                      <View style={styles.slotRow}>
                        <Text style={styles.slotLabel}>👥 Slots:</Text>

                        {slotsLoading ? (
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <ActivityIndicator size="small" color="#007bff" />
                            <Text style={styles.slotValue}>Checking...</Text>
                          </View>
                        ) : slotInfo && slotInfo.requiredTotal > 0 ? (
                          <Text
                            style={[
                              styles.slotValue,
                              slotInfo.isFull ? { color: '#C0392B' } : { color: '#28a745' },
                            ]}
                          >
                            {slotInfo.isFull
                              ? `Full (0 remaining) · ${slotInfo.hiredTotal}/${slotInfo.requiredTotal}`
                              : `Remaining ${slotInfo.remaining} · ${slotInfo.hiredTotal}/${slotInfo.requiredTotal}`}
                          </Text>
                        ) : (
                          <Text style={styles.slotValue}>N/A</Text>
                        )}

                        {/* refresh per internship */}
                        <TouchableOpacity
                          style={styles.slotRefresh}
                          onPress={() => fetchSlotsForInternship(item.jobintern_id)}
                          activeOpacity={0.85}
                        >
                          <Icon name="refresh" size={18} color="#111" />
                        </TouchableOpacity>
                      </View>
                    )}

                    <TouchableOpacity
                      style={[
                        styles.applyBtn,
                        disabled ? { backgroundColor: '#aaa' } : null,
                      ]}
                      disabled={disabled}
                      onPress={() => handleApply(i)}
                    >
                      <Text style={styles.btnText}>{label}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Navbar */}
      <View style={styles.navbar}>
        {[
          { icon: 'home', text: 'Home', route: 'StudentHomeScreen' },
          { icon: 'school', text: 'Companies', route: 'CompaniesShowStdSide' },
          { icon: 'notifications', text: 'Notifications', route: 'StudentCompanyNotifications' },
        ].map((tab, i) => (
          <TouchableOpacity
            key={i}
            style={styles.navItem}
            onPress={() => {
              setCurrentTab(tab.text);
              if (tab.text === 'Home') setCompanyFilter(null);
              navigation.navigate(tab.route);
            }}
          >
            <Icon
              name={tab.icon}
              size={26}
              color={currentTab === tab.text ? '#007bff' : '#999'}
            />
            <Text
              style={[
                styles.navText,
                { color: currentTab === tab.text ? '#007bff' : '#999' },
              ]}
            >
              {tab.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
};

export default StudentHomeScreen;

// ================= STYLES =================
const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#00000055', zIndex: 5
  },

  drawer: {
    position: 'absolute', top: 0, bottom: 0, left: 0,
    width: DRAWER_WIDTH, backgroundColor: '#fff', zIndex: 6,
    paddingTop: 40, elevation: 10
  },
  drawerHeader: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  drawerTitle: { fontSize: 20, fontWeight: '700' },
  drawerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, gap: 12 },
  drawerItemText: { fontSize: 16, color: '#333' },
  drawerDivider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 6 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  title: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center' },

  refreshBtn: { padding: 6, borderRadius: 10, backgroundColor: '#F4F6F8' },

  riskBanner: {
    marginHorizontal: 16,
    marginTop: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FADBD8',
    backgroundColor: '#FFF5F5',
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  riskTitle: { fontWeight: '900', color: '#C0392B', fontSize: 14 },
  riskMsg: { color: '#333', fontWeight: '700', marginTop: 4, fontSize: 12, lineHeight: 16 },
  riskMeta: { marginTop: 6, color: '#777', fontWeight: '800', fontSize: 11 },
  riskClose: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FDEDEC',
    borderWidth: 1, borderColor: '#FADBD8',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 25,
    height: 45,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#000' },

  container: { flex: 1, marginBottom: 70, paddingHorizontal: 16, marginTop: 10 },

  internshipCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    elevation: 2,
  },
  companyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  companyLogo: { width: 50, height: 50, borderRadius: 8, marginLeft: 10 },
  companyLogoPlaceholder: {
    width: 50, height: 50, borderRadius: 8,
    backgroundColor: '#007bff', justifyContent: 'center',
    alignItems: 'center', marginLeft: 10,
  },

  jobTitle: { fontSize: 16, fontWeight: '700', flex: 1 },

  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  statusLabel: { fontWeight: 'bold', color: '#222', fontSize: 14, marginRight: 6 },
  statusText: { color: '#007bff', fontWeight: 'bold', fontSize: 14 },

  expandedContent: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8 },
  detailText: { color: '#444', fontSize: 13, marginVertical: 2 },
  label: { fontWeight: 'bold', color: '#222' },

  // ✅ Slots UI
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  slotLabel: { fontWeight: 'bold', color: '#222', fontSize: 13 },
  slotValue: { fontWeight: '800', fontSize: 13, color: '#333', flex: 1 },
  slotRefresh: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F6F8',
    borderWidth: 1,
    borderColor: '#E6E6E6',
  },

  applyBtn: { backgroundColor: '#28a745', paddingVertical: 10, borderRadius: 6, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },

  noInternText: { textAlign: 'center', color: '#999', marginTop: 20 },

  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 65,
    backgroundColor: '#f1f1f1',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
  },
  navItem: { alignItems: 'center' },
  navText: { fontSize: 12, marginTop: 3, color: '#333' },
});
