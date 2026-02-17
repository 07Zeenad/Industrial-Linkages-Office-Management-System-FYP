// // CompanyHomeScreen.js (Expand icon on Duration line)
// import React, { useEffect, useState, useRef } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   Image,
//   ActivityIndicator,
//   Alert,
//   StyleSheet,
//   LayoutAnimation,
//   UIManager,
//   Platform,
//   Animated,
//   Dimensions,
//   Easing,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useRoute } from '@react-navigation/native';
// import BASE_URL from '../../components/Config';

// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// const { width: WINDOW_WIDTH } = Dimensions.get('window');
// const DRAWER_WIDTH = WINDOW_WIDTH * 0.75;

// const CompanyHomeScreen = ({ navigation }) => {
//   const route = useRoute();
//   const [search, setSearch] = useState('');
//   const [loading, setLoading] = useState(true);
//   const [dashboardData, setDashboardData] = useState(null);
//   const [expandedIds, setExpandedIds] = useState([]);
//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//   const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

//   const fetchDashboard = async (companyId) => {
//     try {
//       setLoading(true);
//       const response = await fetch(`${BASE_URL}/api/company/home/${companyId}`);
//       if (!response.ok) throw new Error(`HTTP ${response.status}`);
//       const data = await response.json();
//       console.log('📦 API Data:', data);

//       setDashboardData({
//         Internships: data.Internship || [],
//         c_logo: data.Company?.c_logo || null,
//         c_id: data.Company?.c_id || null,
//       });
//     } catch (error) {
//       console.error('🚨 Dashboard fetch error:', error.message);
//       Alert.alert('Error', 'Failed to load dashboard. Try again.');
//     } finally {
//       setLoading(false);
//     }
//   };
//   const internships = dashboardData?.Internships || [];

// const total = internships.length;
// const approved = internships.filter(x => x.approval_status === "approved").length;
// const pending = internships.filter(x => x.approval_status === "pending").length;
// const rejected = internships.filter(x => x.approval_status === "rejected").length;
// const active = internships.filter(x => x.status === "active").length;


//   useEffect(() => {
//     const loadCompanyId = async () => {
//       const fromParams = route.params?.companyId;
//       const fromStorage = await AsyncStorage.getItem('companyId');
//       let id = fromParams || fromStorage;
//       if (!id || isNaN(id)) {
//         Alert.alert('Error', 'No valid companyId found. Please login again.');
//         navigation.replace('Login');
//         return;
//       }
//       fetchDashboard(parseInt(id));
//     };
//     loadCompanyId();
//   }, []);

//   const toggleExpand = (id) => {
//     LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
//     setExpandedIds(prev =>
//       prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
//     );
//   };

//   const openDrawer = () => {
//     setIsDrawerOpen(true);
//     Animated.timing(translateX, {
//       toValue: 0,
//       duration: 240,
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
//     Alert.alert('Confirm Logout', 'Are you sure you want to logout?', [
//       { text: 'Cancel', style: 'cancel' },
//       { text: 'Logout', style: 'destructive', onPress: logout },
//     ]);
//   };

//   const logout = async () => {
//     try {
//       await AsyncStorage.multiRemove(['userData', 'companyId', 'studentId', 'adId', 'adminId', 'userRole']);
//       closeDrawer();
//       navigation.reset({
//         index: 0,
//         routes: [{ name: 'Login' }],
//       });
//     } catch (err) {
//       console.error('Logout error', err);
//       Alert.alert('Error', 'Could not logout. Try again.');
//     }
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {isDrawerOpen && (
//         <TouchableOpacity activeOpacity={0.9} onPress={closeDrawer} style={styles.overlay} />
//       )}
//       <Animated.View style={[styles.drawer, { width: DRAWER_WIDTH, transform: [{ translateX }] }]}>
//         <View style={styles.drawerHeader}>
//           <Text style={styles.drawerTitle}>Menu</Text>
//         </View>

//         <TouchableOpacity
//           style={styles.drawerItem}
//           onPress={() => {
//             closeDrawer();
//             navigation.navigate('CompanyChangePasswordScreen', { companyId: dashboardData?.c_id });
//           }}
//         >
//           <Icon name="lock" size={22} color="#333" />
//           <Text style={styles.drawerItemText}>Change Password</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={styles.drawerItem}
//           onPress={() => {
//             closeDrawer();
//             navigation.navigate('UpdateCompanyProfile', {
//               companyData: {
//                 c_id: dashboardData?.c_id,
//                 c_logo: dashboardData?.c_logo,
//               },
//             });
//           }}
//         >
//           <Icon name="edit" size={22} color="#333" />
//           <Text style={styles.drawerItemText}>Update Portfolio</Text>
//         </TouchableOpacity>

//         <View style={styles.drawerDivider} />

//         <TouchableOpacity style={styles.drawerItem} onPress={confirmLogout}>
//           <Icon name="logout" size={22} color="#d9534f" />
//           <Text style={[styles.drawerItemText, { color: '#d9534f' }]}>Logout</Text>
//         </TouchableOpacity>
//       </Animated.View>

//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity style={styles.hamburger} onPress={openDrawer}>
//           <Icon name="menu" size={28} color="#333" />
//         </TouchableOpacity>
//         <Text style={styles.title}>Company Home</Text>
//         <View style={styles.profileWrapper}>
//           {dashboardData?.c_logo ? (
//             <Image source={{ uri: `${BASE_URL}/${dashboardData.c_logo}` }} style={styles.profileImage} />
//           ) : (
//             <View style={styles.profilePlaceholder}>
//               <Text style={styles.profileInitial}>C</Text>
//             </View>
//           )}
//         </View>
//       </View>

//       {/* Search */}
//       <View style={styles.searchContainer}>
//         <Icon name="search" size={20} color="#999" />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search internships...."
//           placeholderTextColor="#999"
//           value={search}
//           onChangeText={setSearch}
//         />
//       </View>
//       {/* Summary Card */}
// {dashboardData && (
//   <View style={styles.summaryCard}>
//     <Text style={styles.summaryTitle}>Internship Overview</Text>

//     <View style={styles.summaryRow}>
//       <Text style={styles.sumLabel}>Total Posted</Text>
//       <Text style={styles.sumValue}>{dashboardData.Internships.length}</Text>
//     </View>

//     <View style={styles.summaryRow}>
//       <Text style={styles.sumLabel}>Approved & Active</Text>
//       <Text style={[styles.sumValue, { color: 'green' }]}>
//         {dashboardData.Internships.filter(x => x.approval_status === 'approved').length}
//       </Text>
//     </View>

//     <View style={styles.summaryRow}>
//       <Text style={styles.sumLabel}>Pending</Text>
//       <Text style={[styles.sumValue, { color: '#f0ad4e' }]}>
//         {dashboardData.Internships.filter(x => x.approval_status === 'pending').length}
//       </Text>
//     </View>

//     <View style={styles.summaryRow}>
//       <Text style={styles.sumLabel}>Rejected</Text>
//       <Text style={[styles.sumValue, { color: 'red' }]}>
//         {dashboardData.Internships.filter(x => x.approval_status === 'rejected').length}
//       </Text>
//     </View>

//     {/* <View style={styles.summaryRow}>
//       <Text style={styles.sumLabel}>Active</Text>
//       <Text style={[styles.sumValue, { color: '#007bff' }]}>
//         {dashboardData.Internships.filter(x => x.status === 'active').length}
//       </Text>
//     </View> */}
//   </View>
// )}


//       <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
//         {loading ? (
//           <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 30 }} />
//         ) : (
//           <>
//             {dashboardData?.Internships?.length > 0 ? (
//               dashboardData.Internships.map((intern) => {
//                 const isExpanded = expandedIds.includes(intern.jobintern_id);
//                 const totalInternees = intern.Skills?.reduce((sum, s) => sum + (s.required_count || 0), 0) || 0;

//                 return (
//                   <View key={intern.jobintern_id} style={styles.internCard}>
//                     {/* Line 1: Title */}
//                     <Text style={styles.internTitle}>{intern.jobintern_title}</Text>

//                     {/* Line 2: Job Type & Location */}
//                     <Text style={styles.internSub}>{intern.job_type} • {intern.job_location}</Text>

//  {/* Line 4: Status & Approval */}
//                     <View style={styles.statusRow}>
//                       <Text style={[styles.statusText, { color: 'green' }]}>Status: {intern.status || 'N/A'}</Text>
//                       <Text style={[styles.statusText, { color: '#007bff' }]}>Approval: {intern.approval_status || 'Pending'}</Text>
//                     </View>

//                     {/* Line 3: Duration + Expand Icon */}
//                     <View style={styles.durationRow}>
//                       <Text style={styles.internSub}>Duration: {intern.estimated_duration_weeks || 'N/A'} wks</Text>
//                       <TouchableOpacity onPress={() => toggleExpand(intern.jobintern_id)}>
//                         <Icon
//                           name={isExpanded ? 'expand-less' : 'expand-more'}
//                           size={26}
//                           color="#007bff"
//                         />
//                       </TouchableOpacity>
//                     </View>

                   

//                     {/* Expanded Body */}
//                     {isExpanded && (
//                       <View style={styles.internBodyExpanded}>
//                         {intern.Skills?.length > 0 && (
                          
//                           <View style={styles.skillRow}>
//                                               <Text style={styles.internTitle}>Tech Requirements : </Text>
//                             {intern.Skills.map((s, idx) => (
//                               <View key={idx} style={[styles.skillChip, { flexDirection: 'row', justifyContent: 'space-between', width: '100%' }]}>
//                                 <Text style={styles.skillText}>{s.skill_name}</Text>
//                                 <Text style={styles.skillText}>{s.required_count}</Text>
//                               </View>
//                             ))}
//                           </View>
//                         )}

//                         <Text style={{ fontWeight: 'bold', color: '#007bff', marginBottom: 6 }}>
//                           Total Internees: {totalInternees}
//                         </Text>

//                         {intern.CourseRequirements?.length > 0 && (
//                           <View style={{ marginBottom: 10 }}>
//                                                                           <Text style={styles.internTitle}>Course Requirements : </Text>
//                             {intern.CourseRequirements.map((c, idx) => (
//                               <View key={idx} style={[styles.skillChip, { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }]}>
//                                 <Text style={styles.skillText}>{c.Course_Desc}</Text>
//                                 <Text style={styles.skillText}>{c.Required_Grade}</Text>
//                               </View>
//                             ))}
//                           </View>
//                         )}

//                         <View style={styles.internBtnRow}>
//                           <TouchableOpacity
//                             style={[styles.actionBtn, { backgroundColor: 'green' }]}
//                             onPress={() => navigation.navigate('CompanyApplicantsScreen', { internshipId: intern.jobintern_id })}
//                           >
//                             <Text style={styles.actionText}>Applicants</Text>
//                           </TouchableOpacity>

//                           {/* <TouchableOpacity
//                             style={[styles.actionBtn, { backgroundColor: '#007bff' }]}
//                             onPress={() => navigation.navigate('PostInternship', { editData: intern })}
//                           >
//                             <Text style={styles.actionText}>Edit</Text>
//                           </TouchableOpacity> */}

//                           <TouchableOpacity
//                             style={[styles.actionBtn, { backgroundColor: '#4AE9C8' }]}
//                             onPress={() => navigation.navigate('ScheduledStudentsScreen', { internshipId: intern.jobintern_id })}
//                           >
//                             <Text style={styles.actionText}>View Scheduled</Text>
//                           </TouchableOpacity>
//                         </View>
//                       </View>
//                     )}
//                   </View>
//                 );
//               })
//             ) : (
//               <Text style={styles.noDataText}>No internships listed yet</Text>
//             )}
//           </>
//         )}
//       </ScrollView>

//       {/* Bottom Navbar */}
//       <View style={styles.navbar}>
//         {['home', 'work', 'school'].map((icon, i) => {
//           const routes = ['CompanyHomeScreen', 'PostInternship', 'HiredStudents'];
//           const isActive = route.name === routes[i];
//           const handlePress = () => navigation.navigate(routes[i]);

//           return (
//             <TouchableOpacity key={i} style={styles.navItem} onPress={handlePress}>
//               <Icon name={icon} size={26} color={isActive ? '#007bff' : '#555'} />
//               <Text style={[styles.navText, isActive && { color: '#007bff', fontWeight: 'bold' }]}>{['Home', 'Internships', 'Internees'][i]}</Text>
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     </SafeAreaView>
//   );
// };

// export default CompanyHomeScreen;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#fff' },

//   overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#00000055', zIndex: 5 },
//   drawer: { position: 'absolute', top: 0, bottom: 0, left: 0, backgroundColor: '#fff', zIndex: 6, elevation: 10, paddingTop: 40 },
//   drawerHeader: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
//   drawerTitle: { fontSize: 20, fontWeight: '700' },
//   drawerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, gap: 12 },
//   drawerItemText: { marginLeft: 12, fontSize: 16, color: '#333' },
//   drawerDivider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 6 },

//   header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#f9f9f9', borderBottomWidth: 1, borderBottomColor: '#ddd' },
//   hamburger: { padding: 6 },
//   title: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center', color: '#333' },
//   profileWrapper: { width: 40, height: 40 },
//   profileImage: { width: 40, height: 40, borderRadius: 20 },
//   profilePlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4AE9C8', justifyContent: 'center', alignItems: 'center' },
//   profileInitial: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

//   searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', borderRadius: 25, height: 45, marginHorizontal: 16, marginTop: 12, paddingHorizontal: 12 },
//   searchInput: { flex: 1, paddingLeft: 10, fontSize: 14, color: '#000' },

//   container: { flex: 1, paddingHorizontal: 16, marginTop: 10, marginBottom: 70 },
//   noDataText: { color: '#777', textAlign: 'center', marginBottom: 10, fontStyle: 'italic', fontSize: 13 },

//   internCard: { backgroundColor: '#fff', borderRadius: 8, padding: 14, marginBottom: 12, elevation: 2, shadowColor: '#ccc', shadowOpacity: 0.3, shadowRadius: 2 },
//   internTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
//   internSub: { fontSize: 13, color: '#777', marginTop: 2 },

//   durationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
//   statusRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
//   statusText: { fontWeight: 'bold', fontSize: 13 },

//   internBodyExpanded: { marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#eee' },

//   skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
//   skillChip: { backgroundColor: '#E0F7FA', borderRadius: 15, paddingVertical: 4, paddingHorizontal: 10 },
//   skillText: { color: '#007bff', fontSize: 12 },

//   internBtnRow: { flexDirection: 'row', justifyContent: 'space-between' },
//   actionBtn: { flex: 1, marginHorizontal: 4, borderRadius: 6, paddingVertical: 8, alignItems: 'center' },
//   actionText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },

//   navbar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', height: 65, backgroundColor: '#f1f1f1', borderTopWidth: 1, borderTopColor: '#ddd', position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: 6 },
//   navItem: { alignItems: 'center' },
//   navText: { fontSize: 12, marginTop: 3, color: '#333' },
//   summaryCard: {
//   backgroundColor: '#f8fbff',     // light blue-ish background
//   borderRadius: 12,
//   borderWidth: 1,
//   borderColor: '#d0e2ff',         // soft blue border
//   padding: 16,
//   marginHorizontal: 16,
//   marginTop : 10,
//   marginBottom: 16,
//   elevation: 4,                   // deeper shadow on android
//   shadowColor: '#7ea6ff',         // blue shadow tint
//   shadowOpacity: 0.25,
//   shadowRadius: 6,
//   shadowOffset: { width: 0, height: 3 },
// },

// summaryTitle: {
//   fontSize: 16,
//   fontWeight: 'bold',
//   marginBottom: 10,
//   color: '#007bff',
//   alignSelf : 'center'
// },
// summaryRow: {
//   flexDirection: 'row',
//   justifyContent: 'space-between',
//   marginVertical: 3,
// },
// sumLabel: {
//   fontSize: 14,
//   color: '#555',
// },
// sumValue: {
//   fontSize: 15,
//   fontWeight: 'bold',
//   color: '#333',
// },

// });

// CompanyHomeScreen.js

// CompanyHomeScreen.js
import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  StyleSheet,
  LayoutAnimation,
  UIManager,
  Platform,
  Animated,
  Dimensions,
  Easing,
  TouchableWithoutFeedback,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import BASE_URL from '../../components/Config';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width: WINDOW_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = WINDOW_WIDTH * 0.75;

const FILTER_OPTIONS = [
  { key: 'all', label: 'All Internships' },
  { key: 'approved', label: 'Approved & Active' },
  { key: 'pending', label: 'Pending' },
  { key: 'rejected', label: 'Rejected' },
];

// ✅ Same navbar, but with active highlight
const BottomNavbar = ({ navigation, activeRoute }) => {
  const tabs = [
    { icon: 'home', label: 'Home', route: 'CompanyHomeScreen' },
    { icon: 'work', label: 'Internships', route: 'PostInternship' },
    { icon: 'school', label: 'Internees', route: 'HiredStudents' },
  ];

  return (
    <View style={styles.navbar}>
      {tabs.map((t) => {
        const isActive = activeRoute === t.route;
        return (
          <TouchableOpacity key={t.route} style={styles.navItem} onPress={() => navigation.navigate(t.route)}>
            <Icon name={t.icon} size={26} color={isActive ? '#007bff' : '#9aa0a6'} />
            <Text style={[styles.navText, { color: isActive ? '#007bff' : '#9aa0a6', fontWeight: isActive ? '700' : '500' }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const CompanyHomeScreen = ({ navigation }) => {
  const route = useRoute();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showFilter, setShowFilter] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [dashboardData, setDashboardData] = useState(null);
  const [expandedIds, setExpandedIds] = useState([]);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  const fetchDashboard = async (companyId, silent = false) => {
    try {
      if (!silent) setLoading(true);

      const response = await fetch(`${BASE_URL}/api/company/home/${companyId}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      setDashboardData({
        Internships: data.Internship || [],
        c_logo: data.Company?.c_logo || null,
        c_id: data.Company?.c_id || null,
      });
    } catch {
      Alert.alert('Error', 'Failed to load dashboard. Try again.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // initial load
  useEffect(() => {
    const loadCompanyId = async () => {
      const fromParams = route.params?.companyId;
      const fromStorage = await AsyncStorage.getItem('companyId');
      const id = fromParams || fromStorage;

      if (!id || isNaN(id)) {
        Alert.alert('Error', 'No valid companyId found. Please login again.');
        navigation.replace('Login');
        return;
      }
      fetchDashboard(parseInt(id, 10));
    };
    loadCompanyId();
  }, []);

  // ✅ 1 dam refresh when coming back (edit/update ke baad)
  useFocusEffect(
    useCallback(() => {
      const id = dashboardData?.c_id;
      if (id) fetchDashboard(id, true);
    }, [dashboardData?.c_id])
  );

  const onRefresh = async () => {
    const id = dashboardData?.c_id;
    if (!id) return;
    setRefreshing(true);
    await fetchDashboard(id, true);
    setRefreshing(false);
  };

  const internships = dashboardData?.Internships || [];

  const filteredInternships = internships.filter((intern) => {
    const matchSearch =
      intern.jobintern_title?.toLowerCase().includes(search.toLowerCase()) ||
      intern.job_location?.toLowerCase().includes(search.toLowerCase()) ||
      intern.job_type?.toLowerCase().includes(search.toLowerCase());

    const matchFilter =
      filter === 'all' ||
      (filter === 'approved' && intern.approval_status === 'approved') ||
      (filter === 'pending' && intern.approval_status === 'pending') ||
      (filter === 'rejected' && intern.approval_status === 'rejected');

    return matchSearch && matchFilter;
  });

  const toggleExpand = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openDrawer = () => {
    setShowFilter(false);
    setIsDrawerOpen(true);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 240,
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

  const logout = async () => {
    await AsyncStorage.multiRemove(['userData', 'companyId', 'studentId', 'adId', 'adminId', 'userRole']);
    closeDrawer();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };
const handleDelete = async (internshipId) => {
  Alert.alert('Confirm Delete', 'Are you sure you want to delete this internship?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: async () => {
        try {
          const resp = await fetch(
            `${BASE_URL}/api/company/delete-internship/${internshipId}`,
            { method: 'DELETE' }
          );

          // ✅ Read actual error/details from server
          const contentType = resp.headers.get('content-type') || '';
          let message = '';

          if (contentType.includes('application/json')) {
            const data = await resp.json();
            message =
              data?.message ||
              data?.Message ||
              data?.error ||
              data?.detail ||
              JSON.stringify(data);
          } else {
            message = await resp.text();
          }

          if (!resp.ok) {
            throw new Error(message || `HTTP ${resp.status}`);
          }

          Alert.alert('Deleted', message || 'Internship deleted successfully');
          fetchDashboard(dashboardData?.c_id, true);
        } catch (err) {
          Alert.alert('Error', err.message || 'Failed to delete');
        }
      },
    },
  ]);
};


  const handleEdit = (intern) => navigation.navigate('PostInternship', { editData: intern });

  return (
    <SafeAreaView style={styles.wrapper}>
      {isDrawerOpen && <TouchableOpacity style={styles.overlay} onPress={closeDrawer} activeOpacity={0.9} />}

      {/* Drawer */}
      <Animated.View style={[styles.drawer, { width: DRAWER_WIDTH, transform: [{ translateX }] }]}>
        <View style={styles.drawerHeader}>
          <Text style={styles.drawerTitle}>Menu</Text>
        </View>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            closeDrawer();
            navigation.navigate('CompanyChangePasswordScreen', { companyId: dashboardData?.c_id });
          }}
        >
          <Icon name="lock" size={22} color="#333" />
          <Text style={styles.drawerItemText}>Change Password</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            closeDrawer();
            navigation.navigate('UpdateCompanyProfile', {
              companyData: { c_id: dashboardData?.c_id, c_logo: dashboardData?.c_logo },
            });
          }}
        >
          <Icon name="edit" size={22} color="#333" />
          <Text style={styles.drawerItemText}>Update Portfolio</Text>
        </TouchableOpacity>

        <View style={styles.drawerDivider} />

        <TouchableOpacity style={styles.drawerItem} onPress={logout}>
          <Icon name="logout" size={22} color="#d9534f" />
          <Text style={[styles.drawerItemText, { color: '#d9534f' }]}>Logout</Text>
        </TouchableOpacity>
      </Animated.View>

      <TouchableWithoutFeedback onPress={() => setShowFilter(false)} accessible={false}>
        <View style={{ flex: 1 }}>
          {/* Header (same as your design) */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.hamburger} onPress={openDrawer}>
              <Icon name="menu" size={28} color="#333" />
            </TouchableOpacity>

            <Text style={styles.title}>Company Home</Text>

            <View style={styles.profileWrapper}>
              {dashboardData?.c_logo ? (
                <Image source={{ uri: `${BASE_URL}/${dashboardData.c_logo}` }} style={styles.profileImage} />
              ) : (
                <View style={styles.profilePlaceholder}>
                  <Text style={styles.profileInitial}>C</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.searchContainer}>
            <Icon name="search" size={20} color="#999" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search internships..."
              placeholderTextColor="#999"
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* Filter dropdown */}
          <View style={styles.dropdownWrapper}>
            <TouchableOpacity style={styles.dropdownBtn} onPress={() => setShowFilter((prev) => !prev)}>
              <Text style={styles.dropdownText}>{FILTER_OPTIONS.find((f) => f.key === filter)?.label}</Text>
              <Icon name={showFilter ? 'expand-less' : 'expand-more'} size={24} color="#007bff" />
            </TouchableOpacity>

            {showFilter && (
              <View style={styles.dropdownMenu}>
                {FILTER_OPTIONS.map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={[styles.dropdownItem, filter === item.key && { backgroundColor: '#e9f2ff' }]}
                    onPress={() => {
                      setFilter(item.key);
                      setShowFilter(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <ScrollView
            style={styles.container}
            keyboardShouldPersistTaps="handled"
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {loading ? (
              <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 30 }} />
            ) : filteredInternships.length > 0 ? (
              filteredInternships.map((intern) => {
                const isExpanded = expandedIds.includes(intern.jobintern_id);
                // const totalInternees =
                //   (intern.Skills?.reduce((s, x) => s + (x.required_count || 0), 0) || 0) +
                //   (intern.CourseRequirements?.length || 0);
                const totalInternees =
  intern.Skills?.reduce(
    (sum, skill) => sum + Number(skill.required_count || 0),
    0
  ) || 0;


                return (
                  <View key={intern.jobintern_id} style={styles.internCard}>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.internTitle}>{intern.jobintern_title}</Text>

                      <View style={styles.cardActions}>
                        <TouchableOpacity onPress={() => handleEdit(intern)}>
                          <Icon name="edit" size={22} color="#007bff" />
                        </TouchableOpacity>

                        {(intern.approval_status === 'rejected' || intern.approval_status === 'pending') && (
                          <TouchableOpacity onPress={() => handleDelete(intern.jobintern_id)}>
                            <Icon name="delete" size={22} color="#dc3545" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>

                    <Text style={styles.internSub}>
                      {intern.job_type} • {intern.job_location}
                    </Text>

                    <View style={styles.statusRow}>
                      <Text style={[styles.statusText, { color: 'green' }]}>Status: {intern.status}</Text>
                      <Text style={[styles.statusText, { color: '#007bff' }]}>Approval: {intern.approval_status}</Text>
                    </View>

                    <View style={styles.durationRow}>
                      <Text style={styles.internSub}>Duration: {intern.estimated_duration_weeks} wks</Text>
                      <TouchableOpacity onPress={() => toggleExpand(intern.jobintern_id)}>
                        <Icon name={isExpanded ? 'expand-less' : 'expand-more'} size={26} color="#007bff" />
                      </TouchableOpacity>
                    </View>

                    {isExpanded && (
                      <View style={styles.internBodyExpanded}>
                        {intern.Skills?.length > 0 && (
                          <View style={styles.block}>
                            <Text style={styles.blockTitle}>Tech Requirements</Text>
                            {intern.Skills.map((s, idx) => (
                              <View key={idx} style={styles.reqRow}>
                                <Text style={styles.reqLeft}>{s.skill_name}</Text>
                                <Text style={styles.reqRight}>{s.required_count}</Text>
                              </View>
                            ))}
                          </View>
                        )}

                        {intern.CourseRequirements?.length > 0 && (
                          <View style={styles.block}>
                            <Text style={styles.blockTitle}>Course Requirements</Text>
                            {intern.CourseRequirements.map((c, idx) => (
                              <View key={idx} style={styles.reqRow}>
                                <Text style={styles.reqLeft}>{c.Course_Desc}</Text>
                                <Text style={styles.reqRight}>{c.Required_Grade}</Text>
                              </View>
                            ))}
                          </View>
                        )}

                        <Text style={styles.totalText}>Total Internees: {totalInternees}</Text>

                        <View style={styles.internBtnRow}>
                          <TouchableOpacity
                            style={[styles.actionBtn, { backgroundColor: 'green' }]}
                            onPress={() => navigation.navigate('CompanyApplicantsScreen', { internshipId: intern.jobintern_id })}
                          >
                            <Text style={styles.actionText}>Applicants</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[styles.actionBtn, { backgroundColor: '#4AE9C8' }]}
                            onPress={() => navigation.navigate('ScheduledStudentsScreen', { internshipId: intern.jobintern_id })}
                          >
                            <Text style={styles.actionText}>View Scheduled</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })
            ) : (
              <Text style={styles.noDataText}>No internships match your search/filter</Text>
            )}
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>

      <BottomNavbar navigation={navigation} activeRoute={route.name} />
    </SafeAreaView>
  );
};

export default CompanyHomeScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#fff' },

  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#00000055', zIndex: 5 },
  drawer: { position: 'absolute', top: 0, bottom: 0, left: 0, backgroundColor: '#fff', zIndex: 6, elevation: 10, paddingTop: 40 },
  drawerHeader: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  drawerTitle: { fontSize: 20, fontWeight: '700' },
  drawerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, gap: 12 },
  drawerItemText: { marginLeft: 12, fontSize: 16, color: '#333' },
  drawerDivider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 6 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  hamburger: { padding: 6 },
  title: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center', color: '#333' },

  profileWrapper: { width: 40, height: 40 },
  profileImage: { width: 40, height: 40, borderRadius: 20 },
  profilePlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4AE9C8', justifyContent: 'center', alignItems: 'center' },
  profileInitial: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', borderRadius: 25, height: 45, marginHorizontal: 16, marginTop: 12, paddingHorizontal: 12 },
  searchInput: { flex: 1, paddingLeft: 10, fontSize: 14, color: '#000' },

  dropdownWrapper: { marginHorizontal: 16, marginTop: 10, zIndex: 10 },
  dropdownBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F5F5F5', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#eee' },
  dropdownText: { color: '#333', fontWeight: '700' },
  dropdownMenu: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee', borderRadius: 10, marginTop: 6, overflow: 'hidden' },
  dropdownItem: { paddingVertical: 12, paddingHorizontal: 12 },
  dropdownItemText: { color: '#333', fontSize: 14, fontWeight: '600' },

  container: { flex: 1, paddingHorizontal: 16, marginTop: 10, marginBottom: 70 },
  noDataText: { color: '#777', textAlign: 'center', marginBottom: 10, fontStyle: 'italic', fontSize: 13 },

  internCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#ececec' },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardActions: { flexDirection: 'row', gap: 10 },

  internTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', flex: 1, paddingRight: 10 },
  internSub: { fontSize: 13, color: '#777', marginTop: 4 },

  durationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  statusText: { fontWeight: 'bold', fontSize: 13 },

  internBodyExpanded: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#eee' },

  block: { backgroundColor: '#f7fbff', borderRadius: 12, padding: 10, marginBottom: 10, borderWidth: 1, borderColor: '#e6f0ff' },
  blockTitle: { fontWeight: '800', color: '#007bff', marginBottom: 8 },

  reqRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#eaf2ff' },
  reqLeft: { color: '#333', fontWeight: '600', flex: 1, paddingRight: 10 },
  reqRight: { color: '#007bff', fontWeight: '800' },

  totalText: { fontWeight: '800', color: '#007bff', marginBottom: 10 },

  internBtnRow: { flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: { flex: 1, marginHorizontal: 4, borderRadius: 10, paddingVertical: 10 },
  actionText: { color: '#fff', fontWeight: '800', textAlign: 'center', fontSize: 13 },

  navbar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#ddd', backgroundColor: '#fff' },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navText: { fontSize: 12, marginTop: 2 },
});
