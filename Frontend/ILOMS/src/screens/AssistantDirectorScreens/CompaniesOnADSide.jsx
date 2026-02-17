// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   TouchableOpacity,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import BASE_URL from '../../components/Config';
// import { useNavigation, useRoute } from '@react-navigation/native';

// const CompaniesOnADSide = () => {
//   const [companies, setCompanies] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const navigation = useNavigation();
//   const route = useRoute();
//   const activeTab = route.name;

//   useEffect(() => {
//     fetchCompaniesWithRating();
//   }, []);

//   const fetchCompaniesWithRating = async () => {
//     try {
//       const resCompanies = await fetch(`${BASE_URL}/api/AD/companies/all`);
//       const companiesData = await resCompanies.json();

//       const companiesWithRating = await Promise.all(
//         (companiesData || []).map(async (company) => {
//           try {
//             const resRating = await fetch(`${BASE_URL}/api/AD/getCompanyRating/${company.c_id}`);
//             const ratingData = await resRating.json();

//             // Safe defaults
//             const total = Number(ratingData?.TotalStudents ?? 0);
//             const star = Number(ratingData?.StarRating ?? 0);
//             const final = Number(ratingData?.FinalRating ?? 0);

//             // Optional display tweak: if students exist but star rounded to 0, show 0.5 (purely UI)
//             const displayStar = total > 0 && star === 0 ? 0.5 : star;

//             return {
//               ...company,
//               StarRating: displayStar,
//               FinalRating: final,
//               TotalStudents: total,
//             };
//           } catch (err) {
//             console.log('Error fetching rating for company:', company?.c_name, err);
//             return { ...company, StarRating: 0, FinalRating: 0, TotalStudents: 0 };
//           }
//         })
//       );

//       setCompanies(companiesWithRating);
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Failed to load companies.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderStars = (starRating) => {
//     const stars = [];
//     const rating = Number(starRating || 0);
//     const fullStars = Math.floor(rating);
//     const halfStar = rating - fullStars >= 0.5;

//     for (let i = 0; i < 5; i++) {
//       if (i < fullStars) {
//         stars.push(<Icon key={i} name="star" size={20} color="#FFD700" style={{ marginRight: 2 }} />);
//       } else if (i === fullStars && halfStar) {
//         stars.push(<Icon key={i} name="star-half" size={20} color="#FFD700" style={{ marginRight: 2 }} />);
//       } else {
//         stars.push(<Icon key={i} name="star-border" size={20} color="#ccc" style={{ marginRight: 2 }} />);
//       }
//     }
//     return stars;
//   };

//   const renderReviewText = (count) => {
//     const n = Number(count || 0);
//     return `${n} ${n === 1 ? 'review' : 'reviews'}`;
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#333" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Companies</Text>
//         <View style={styles.headerRight}>
//           <Text style={styles.headerInitial}>AD</Text>
//         </View>
//       </View>

//       {loading ? (
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color="#007bff" />
//           <Text>Loading companies...</Text>
//         </View>
//       ) : (
//         <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
//           {companies.length > 0 ? (
//             companies.map((item, index) => (
//               <View key={index} style={styles.card}>

//                 {/* Top row: Company name and star rating */}
//                 <View style={styles.topRow}>
//                   <Text style={styles.companyName}>{item.c_name}</Text>

//                   <View style={styles.ratingBlock}>
//                     <View style={styles.starRowTop}>
//                       {renderStars(item.StarRating)}
//                       <Text style={styles.starValue}>({Number(item.StarRating || 0).toFixed(1)})</Text>
//                     </View>

//                     {/* ✅ Review count shown here */}
//                     <Text style={styles.reviewCount}>
//                       {renderReviewText(item.TotalStudents)}
//                     </Text>
//                   </View>
//                 </View>

//                 {/* Info row */}
//                 <View style={styles.infoRow}>
//                   <Text style={styles.infoText}>
//                     📧 {item.c_email || 'N/A'} | 🏢 {item.c_address || 'N/A'}
//                   </Text>
//                   <Text style={styles.infoSubText}>👤 {item.c_focalperson || 'N/A'}</Text>
//                 </View>

//                 {/* Buttons and logo */}
//                 <View style={styles.bottomRow}>
//                   <View style={styles.btnContainer}>
//                     <TouchableOpacity
//                       style={styles.btn}
//                       onPress={() =>
//                         navigation.navigate('InterneeScreen', {
//                           companyId: item.c_id,
//                           companyName: item.c_name,
//                         })
//                       }
//                     >
//                       <Text style={styles.btnText}>View Students</Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity
//                       style={[styles.btn, { backgroundColor: '#ff9800' }]}
//                       onPress={() =>
//                         navigation.navigate('InternFeedbackScreen', {
//                           companyId: item.c_id,
//                           companyName: item.c_name,
//                         })
//                       }
//                     >
//                       <Text style={styles.btnText}>View Feedback</Text>
//                     </TouchableOpacity>
//                   </View>

//                   {item.c_logo ? (
//                     <Image source={{ uri: `${BASE_URL}${item.c_logo}` }} style={styles.logo} />
//                   ) : (
//                     <View style={styles.logoPlaceholder}>
//                       <Text style={styles.logoLetter}>
//                         {item.c_name?.charAt(0)?.toUpperCase() || 'C'}
//                       </Text>
//                     </View>
//                   )}
//                 </View>
//               </View>
//             ))
//           ) : (
//             <Text style={styles.noText}>No companies available.</Text>
//           )}
//         </ScrollView>
//       )}

//       {/* Navbar */}
//       <View style={styles.navbar}>
//         {[
//           { icon: 'home', text: 'Home', route: 'AssistantDirectorHomeScreen' },
//           { icon: 'school', text: 'Students', route: 'EligibleStudentsScreen' },
//           { icon: 'business', text: 'Companies', route: 'CompaniesOnADSide' },
//         ].map((tab, index) => {
//           const isActive = activeTab === tab.route;
//           return (
//             <TouchableOpacity
//               key={index}
//               style={styles.navItem}
//               onPress={() => navigation.navigate(tab.route)}
//             >
//               <Icon name={tab.icon} size={26} color={isActive ? '#007bff' : '#555'} />
//               <Text style={[styles.navText, { color: isActive ? '#007bff' : '#333' }]}>
//                 {tab.text}
//               </Text>
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     </SafeAreaView>
//   );
// };

// export default CompaniesOnADSide;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#fff' },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 14,
//     paddingHorizontal: 16,
//     backgroundColor: '#f9f9f9',
//     borderBottomWidth: 1,
//     borderColor: '#ddd',
//   },
//   headerTitle: { flex: 1, textAlign: 'center', fontSize: 20, fontWeight: '700' },
//   headerRight: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: '#4AE9C8',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   headerInitial: { color: '#fff', fontWeight: 'bold' },

//   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   container: { padding: 14, marginBottom: 70 },

//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 16,
//     marginVertical: 8,
//     borderWidth: 1,
//     borderColor: '#eee',
//     shadowColor: '#000',
//     shadowOpacity: 0.08,
//     shadowRadius: 4,
//     elevation: 2,
//   },

//   topRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-start',
//     marginBottom: 8,
//   },

//   companyName: { fontSize: 18, fontWeight: '700', color: '#007bff', flex: 1, paddingRight: 10 },

//   ratingBlock: { alignItems: 'flex-end' },
//   starRowTop: { flexDirection: 'row', alignItems: 'center' },
//   starValue: { fontSize: 14, fontWeight: '600', color: '#555', marginLeft: 6 },

//   // ✅ Reviews text style
//   reviewCount: { fontSize: 12, color: '#666', marginTop: 3 },

//   infoRow: { marginBottom: 12 },
//   infoText: { fontSize: 13, color: '#444' },
//   infoSubText: { fontSize: 12, color: '#666', marginTop: 2 },

//   bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   btnContainer: { flexDirection: 'row', justifyContent: 'space-between', flex: 1 },
//   btn: {
//     flex: 1,
//     backgroundColor: '#28a745',
//     paddingVertical: 10,
//     marginRight: 6,
//     borderRadius: 6,
//     alignItems: 'center',
//   },
//   btnText: { color: '#fff', fontWeight: '600' },

//   logo: { width: 80, height: 80, borderRadius: 10, marginLeft: 12 },
//   logoPlaceholder: {
//     width: 80,
//     height: 80,
//     borderRadius: 10,
//     backgroundColor: '#007bff',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: 12,
//   },
//   logoLetter: { color: '#fff', fontSize: 28, fontWeight: 'bold' },

//   noText: { textAlign: 'center', marginTop: 20 },

//   navbar: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     height: 65,
//     backgroundColor: '#f1f1f1',
//     borderTopWidth: 1,
//     borderColor: '#ddd',
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//   },
//   navItem: { alignItems: 'center' },
//   navText: { fontSize: 12, marginTop: 3 },
// });

//////////////////////////////////////////////////////////////////////



// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   TouchableOpacity,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import BASE_URL from '../../components/Config';
// import { useNavigation, useRoute } from '@react-navigation/native';

// const CompaniesOnADSide = () => {
//   const [companies, setCompanies] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const navigation = useNavigation();
//   const route = useRoute();
//   const activeTab = route.name;

//   useEffect(() => {
//     fetchCompanies();
//   }, []);

//   const fetchCompanies = async () => {
//     try {
//       const resCompanies = await fetch(`${BASE_URL}/api/AD/companies/all`);
//       const companiesData = await resCompanies.json();
//       setCompanies(companiesData || []);
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Failed to load companies.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#333" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Companies</Text>
//         <View style={styles.headerRight}>
//           <Text style={styles.headerInitial}>AD</Text>
//         </View>
//       </View>

//       {loading ? (
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color="#007bff" />
//           <Text>Loading companies...</Text>
//         </View>
//       ) : (
//         <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
//           {companies.length > 0 ? (
//             companies.map((item, index) => (
//               <View key={index} style={styles.card}>

//                 {/* Company Name */}
//                 <View style={styles.topRow}>
//                   <Text style={styles.companyName}>{item.c_name}</Text>
//                 </View>

//                 {/* Info */}
//                 <View style={styles.infoRow}>
//                   <Text style={styles.infoText}>
//                     📧 {item.c_email || 'N/A'} | 🏢 {item.c_address || 'N/A'}
//                   </Text>
//                   <Text style={styles.infoSubText}>
//                     👤 {item.c_focalperson || 'N/A'}
//                   </Text>
//                 </View>

//                 {/* Buttons + Logo */}
//                 <View style={styles.bottomRow}>
//                   <View style={styles.btnContainer}>
//                     <TouchableOpacity
//                       style={styles.btn}
//                       onPress={() =>
//                         navigation.navigate('InterneeScreen', {
//                           companyId: item.c_id,
//                           companyName: item.c_name,
//                         })
//                       }
//                     >
//                       <Text style={styles.btnText}>View Students</Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity
//                       style={[styles.btn, { backgroundColor: '#ff9800' }]}
//                       onPress={() =>
//                         navigation.navigate('InternFeedbackScreen', {
//                           companyId: item.c_id,
//                           companyName: item.c_name,
//                         })
//                       }
//                     >
//                       <Text style={styles.btnText}>View Feedback</Text>
//                     </TouchableOpacity>
//                   </View>

//                   {item.c_logo ? (
//                     <Image
//                       source={{ uri: `${BASE_URL}${item.c_logo}` }}
//                       style={styles.logo}
//                     />
//                   ) : (
//                     <View style={styles.logoPlaceholder}>
//                       <Text style={styles.logoLetter}>
//                         {item.c_name?.charAt(0)?.toUpperCase() || 'C'}
//                       </Text>
//                     </View>
//                   )}
//                 </View>
//               </View>
//             ))
//           ) : (
//             <Text style={styles.noText}>No companies available.</Text>
//           )}
//         </ScrollView>
//       )}

//       {/* Navbar */}
//       <View style={styles.navbar}>
//         {[
//           { icon: 'home', text: 'Home', route: 'AssistantDirectorHomeScreen' },
//           { icon: 'school', text: 'Students', route: 'EligibleStudentsScreen' },
//           { icon: 'business', text: 'Companies', route: 'CompaniesOnADSide' },
//         ].map((tab, index) => {
//           const isActive = activeTab === tab.route;
//           return (
//             <TouchableOpacity
//               key={index}
//               style={styles.navItem}
//               onPress={() => navigation.navigate(tab.route)}
//             >
//               <Icon name={tab.icon} size={26} color={isActive ? '#007bff' : '#555'} />
//               <Text style={[styles.navText, { color: isActive ? '#007bff' : '#333' }]}>
//                 {tab.text}
//               </Text>
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     </SafeAreaView>
//   );
// };

// export default CompaniesOnADSide;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#fff' },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 14,
//     paddingHorizontal: 16,
//     backgroundColor: '#f9f9f9',
//     borderBottomWidth: 1,
//     borderColor: '#ddd',
//   },
//   headerTitle: { flex: 1, textAlign: 'center', fontSize: 20, fontWeight: '700' },
//   headerRight: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: '#4AE9C8',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   headerInitial: { color: '#fff', fontWeight: 'bold' },

//   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   container: { padding: 14, marginBottom: 70 },

//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 16,
//     marginVertical: 8,
//     borderWidth: 1,
//     borderColor: '#eee',
//     elevation: 2,
//   },

//   topRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 8,
//   },

//   companyName: { fontSize: 18, fontWeight: '700', color: '#007bff', flex: 1 },

//   infoRow: { marginBottom: 12 },
//   infoText: { fontSize: 13, color: '#444' },
//   infoSubText: { fontSize: 12, color: '#666', marginTop: 2 },

//   bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   btnContainer: { flexDirection: 'row', flex: 1 },
//   btn: {
//     flex: 1,
//     backgroundColor: '#28a745',
//     paddingVertical: 10,
//     marginRight: 6,
//     borderRadius: 6,
//     alignItems: 'center',
//   },
//   btnText: { color: '#fff', fontWeight: '600' },

//   logo: { width: 80, height: 80, borderRadius: 10, marginLeft: 12 },
//   logoPlaceholder: {
//     width: 80,
//     height: 80,
//     borderRadius: 10,
//     backgroundColor: '#007bff',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: 12,
//   },
//   logoLetter: { color: '#fff', fontSize: 28, fontWeight: 'bold' },

//   noText: { textAlign: 'center', marginTop: 20 },

//   navbar: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     height: 65,
//     backgroundColor: '#f1f1f1',
//     borderTopWidth: 1,
//     borderColor: '#ddd',
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//   },
//   navItem: { alignItems: 'center' },
//   navText: { fontSize: 12, marginTop: 3 },
// });



// import React, { useEffect, useMemo, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   TouchableOpacity,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
// } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import BASE_URL from "../../components/Config";
// import { useNavigation, useRoute } from "@react-navigation/native";

// const CompaniesOnADSide = () => {
//   const navigation = useNavigation();
//   const route = useRoute();
//   const activeTab = route.name;

//   const [loading, setLoading] = useState(true);
//   const [analytics, setAnalytics] = useState(null);

//   const [filterTab, setFilterTab] = useState("all"); // all | active | dead
//   const [months, setMonths] = useState(3);           // 1 | 2 | 3
//   const [activeDays, setActiveDays] = useState(60);  // active threshold

//   useEffect(() => {
//     fetchCompaniesAnalytics();
//   }, [months, activeDays]);

//   const fetchCompaniesAnalytics = async () => {
//     setLoading(true);
//     try {
//       const res = await fetch(
//         `${BASE_URL}/api/AD/companies/analytics?months=${months}&activeDays=${activeDays}`
//       );
//       const data = await res.json();

//       if (!res.ok || !data?.success) {
//         Alert.alert("Error", "Failed to load companies analytics.");
//         setAnalytics(null);
//       } else {
//         setAnalytics(data);
//       }
//     } catch (err) {
//       console.error(err);
//       Alert.alert("Error", "Failed to load companies analytics.");
//       setAnalytics(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const companies = useMemo(() => {
//     const list = analytics?.companies || [];
//     if (filterTab === "active") return list.filter((c) => c.is_active);
//     if (filterTab === "dead") return list.filter((c) => !c.is_active);
//     return list;
//   }, [analytics, filterTab]);

//   const formatLogo = (path) => {
//     if (!path) return null;
//     return `${BASE_URL}${String(path).replace(/\\/g, "/")}`;
//   };

//   const formatMonth = (y, m) => {
//     const mm = String(m).padStart(2, "0");
//     return `${y}-${mm}`;
//   };

//   const formatDate = (d) => {
//     if (!d) return "N/A";
//     try {
//       return new Date(d).toISOString().split("T")[0];
//     } catch {
//       return "N/A";
//     }
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#111" />
//         </TouchableOpacity>

//         <Text style={styles.headerTitle}>Companies</Text>

//         <TouchableOpacity onPress={fetchCompaniesAnalytics} style={styles.headerIconBtn}>
//           <Icon name="refresh" size={22} color="#111" />
//         </TouchableOpacity>
//       </View>

//       {/* Filters */}
//       <View style={styles.filters}>
//         <View style={styles.tabRow}>
//           {[
//             { key: "all", label: "All" },
//             { key: "active", label: "Active" },
//             { key: "dead", label: "Dead" },
//           ].map((t) => {
//             const on = filterTab === t.key;
//             return (
//               <TouchableOpacity
//                 key={t.key}
//                 style={[styles.tab, on && styles.tabOn]}
//                 onPress={() => setFilterTab(t.key)}
//               >
//                 <Text style={[styles.tabText, on && styles.tabTextOn]}>{t.label}</Text>
//               </TouchableOpacity>
//             );
//           })}
//         </View>

//         <View style={styles.monthRow}>
//           <Text style={styles.smallLabel}>Report:</Text>
//           {[1, 2, 3].map((m) => {
//             const on = months === m;
//             return (
//               <TouchableOpacity
//                 key={m}
//                 style={[styles.pill, on && styles.pillOn]}
//                 onPress={() => setMonths(m)}
//               >
//                 <Text style={[styles.pillText, on && styles.pillTextOn]}>{m} month</Text>
//               </TouchableOpacity>
//             );
//           })}

//           <View style={{ flex: 1 }} />

//           <TouchableOpacity
//             style={styles.pill}
//             onPress={() => setActiveDays((p) => (p === 60 ? 90 : 60))}
//           >
//             <Text style={styles.pillText}>ActiveDays: {activeDays}</Text>
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Summary */}
//       {analytics?.summary && (
//         <View style={styles.summary}>
//           <View style={styles.summaryCard}>
//             <Text style={styles.summaryTitle}>Companies</Text>
//             <Text style={styles.summaryValue}>{analytics.summary.total_companies}</Text>
//           </View>

//           <View style={styles.summaryCard}>
//             <Text style={styles.summaryTitle}>Active</Text>
//             <Text style={[styles.summaryValue, { color: "#1BA889" }]}>
//               {analytics.summary.active_companies}
//             </Text>
//           </View>

//           <View style={styles.summaryCard}>
//             <Text style={styles.summaryTitle}>Dead</Text>
//             <Text style={[styles.summaryValue, { color: "#C0392B" }]}>
//               {analytics.summary.dead_companies}
//             </Text>
//           </View>

//           <View style={styles.summaryCard}>
//             <Text style={styles.summaryTitle}>Posts</Text>
//             <Text style={styles.summaryValue}>{analytics.summary.total_posts_last_n}</Text>
//           </View>
//         </View>
//       )}

//       {/* Content */}
//       {loading ? (
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color="#1BA889" />
//           <Text style={{ marginTop: 10, color: "#666" }}>Loading report...</Text>
//         </View>
//       ) : (
//         <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
//           {companies.length > 0 ? (
//             companies.map((item, index) => {
//               const logo = formatLogo(item.c_logo);
//               const statusColor = item.is_active ? "#1BA889" : "#C0392B";
//               const statusText = item.is_active ? "ACTIVE" : "DEAD";

//               return (
//                 <View key={index} style={styles.card}>
//                   {/* Top row */}
//                   <View style={styles.topRow}>
//                     <Text style={styles.companyName}>{item.c_name}</Text>
//                     <View style={[styles.statusChip, { borderColor: statusColor }]}>
//                       <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
//                     </View>
//                   </View>

//                   {/* Info */}
//                   <Text style={styles.infoText}>📧 {item.c_email || "N/A"}</Text>
//                   <Text style={styles.infoText}>🏢 {item.c_address || "N/A"}</Text>
//                   <Text style={styles.infoSubText}>👤 {item.c_focalperson || "N/A"}</Text>

//                   {/* Report row */}
//                   <View style={styles.reportRow}>
//                     <View style={styles.metric}>
//                       <Text style={styles.metricLabel}>Posts ({months}m)</Text>
//                       <Text style={styles.metricValue}>{item.total_posts_last_n || 0}</Text>
//                     </View>

//                     <View style={styles.metric}>
//                       <Text style={styles.metricLabel}>Last Post</Text>
//                       <Text style={styles.metricValue}>{formatDate(item.last_post_date)}</Text>
//                     </View>

//                     {/* Slots placeholder */}
//                     <View style={styles.metric}>
//                       <Text style={styles.metricLabel}>Slots</Text>
//                       <Text style={styles.metricValue}>-</Text>
//                     </View>
//                   </View>

//                   {/* Monthly breakdown */}
//                   <View style={styles.breakdown}>
//                     <Text style={styles.breakdownTitle}>Monthly Posting</Text>
//                     {item.monthly && item.monthly.length > 0 ? (
//                       item.monthly.map((m, i) => (
//                         <Text key={i} style={styles.breakdownLine}>
//                           {formatMonth(m.year, m.month)}: {m.count}
//                         </Text>
//                       ))
//                     ) : (
//                       <Text style={styles.breakdownLineMuted}>No postings in selected months.</Text>
//                     )}
//                   </View>

//                   {/* Buttons + logo */}
                  
//                  <View style={styles.bottomRow}>
//   <View style={styles.btnContainer}>
//     <TouchableOpacity
//       style={[styles.btn, styles.btnGreen]}
//       onPress={() =>
//         navigation.navigate("InterneeScreen", {
//           companyId: item.c_id,
//           companyName: item.c_name,
//         })
//       }
//     >
//       <Text style={styles.btnText}>View Students</Text>
//     </TouchableOpacity>

//     <TouchableOpacity
//       style={[styles.btn, styles.btnOrange]}
//       onPress={() =>
//         navigation.navigate("InternFeedbackScreen", {
//           companyId: item.c_id,
//           companyName: item.c_name,
//         })
//       }
//     >
//       <Text style={styles.btnText}>View Feedback</Text>
//     </TouchableOpacity>

//     <TouchableOpacity
//       style={[styles.btn, styles.btnDark]}
//       onPress={() =>
//         navigation.navigate("CompanyInternshipsScreen", {
//           companyId: item.c_id,
//           companyName: item.c_name,
//         })
//       }
//     >
//       <Text style={styles.btnText}>View Internships</Text>
//     </TouchableOpacity>
//   </View>

//   {logo ? (
//     <Image source={{ uri: logo }} style={styles.logo} />
//   ) : (
//     <View style={styles.logoPlaceholder}>
//       <Text style={styles.logoLetter}>
//         {item.c_name?.charAt(0)?.toUpperCase() || "C"}
//       </Text>
//     </View>
//   )}
// </View>

//                 </View>
//               );
//             })
//           ) : (
//             <Text style={styles.noText}>No companies available.</Text>
//           )}
//         </ScrollView>
//       )}

//       {/* Navbar */}
//       <View style={styles.navbar}>
//         {[
//           { icon: "home", text: "Home", route: "AssistantDirectorHomeScreen" },
//           { icon: "school", text: "Students", route: "EligibleStudentsScreen" },
//           { icon: "business", text: "Companies", route: "CompaniesOnADSide" },
//         ].map((tab, index) => {
//           const isActive = activeTab === tab.route;
//           return (
//             <TouchableOpacity
//               key={index}
//               style={styles.navItem}
//               onPress={() => navigation.navigate(tab.route)}
//             >
//               <Icon name={tab.icon} size={26} color={isActive ? "#1BA889" : "#555"} />
//               <Text style={[styles.navText, { color: isActive ? "#1BA889" : "#333" }]}>
//                 {tab.text}
//               </Text>
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     </SafeAreaView>
//   );
// };

// export default CompaniesOnADSide;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: "#fff" },

//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 14,
//     paddingHorizontal: 16,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderColor: "#eee",
//   },
//   headerTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "900", color: "#111" },
//   headerIconBtn: { padding: 6, borderRadius: 10, backgroundColor: "#F4F6F8" },

//   filters: { paddingHorizontal: 14, paddingTop: 12 },
//   tabRow: { flexDirection: "row", gap: 10 },
//   tab: {
//     flex: 1,
//     paddingVertical: 10,
//     borderRadius: 12,
//     backgroundColor: "#F4F6F8",
//     alignItems: "center",
//   },
//   tabOn: { backgroundColor: "#1BA889" },
//   tabText: { fontWeight: "900", color: "#111" },
//   tabTextOn: { color: "#fff" },

//   monthRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap" },
//   smallLabel: { color: "#666", fontWeight: "800" },
//   pill: {
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderRadius: 999,
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     backgroundColor: "#fff",
//   },
//   pillOn: { backgroundColor: "#111", borderColor: "#111" },
//   pillText: { fontWeight: "900", fontSize: 12, color: "#111" },
//   pillTextOn: { color: "#fff" },

//   summary: {
//     flexDirection: "row",
//     gap: 10,
//     paddingHorizontal: 14,
//     marginTop: 12,
//   },
//   summaryCard: {
//     flex: 1,
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 12,
//   },
//   summaryTitle: { color: "#666", fontWeight: "800", fontSize: 12 },
//   summaryValue: { fontSize: 18, fontWeight: "900", color: "#111", marginTop: 6 },

//   loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },

//   container: { padding: 14, marginBottom: 70 },

//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     marginVertical: 8,
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//   },

//   topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
//   companyName: { fontSize: 16, fontWeight: "900", color: "#111", flex: 1, paddingRight: 10 },

//   statusChip: {
//     paddingVertical: 6,
//     paddingHorizontal: 10,
//     borderRadius: 999,
//     borderWidth: 1,
//     backgroundColor: "#fff",
//   },
//   statusText: { fontWeight: "900", fontSize: 11 },

//   infoText: { fontSize: 12, color: "#444", marginTop: 6 },
//   infoSubText: { fontSize: 12, color: "#666", marginTop: 4 },

//   reportRow: {
//     marginTop: 12,
//     flexDirection: "row",
//     gap: 10,
//   },
//   metric: {
//     flex: 1,
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     borderRadius: 12,
//     padding: 10,
//     backgroundColor: "#F4F6F8",
//   },
//   metricLabel: { color: "#666", fontWeight: "800", fontSize: 11 },
//   metricValue: { color: "#111", fontWeight: "900", marginTop: 6, fontSize: 12 },

//   breakdown: { marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#E9EEF2" },
//   breakdownTitle: { fontWeight: "900", color: "#111", marginBottom: 6 },
//   breakdownLine: { color: "#333", fontWeight: "700", marginTop: 4, fontSize: 12 },
//   breakdownLineMuted: { color: "#777", fontWeight: "700", fontSize: 12 },

//   bottomRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
//   btnContainer: { flexDirection: "row", flex: 1, gap: 8 },
//   btn: {
//     flex: 1,
//     paddingVertical: 10,
//     borderRadius: 12,
//     alignItems: "center",
//   },
//   btnText: { color: "#fff", fontWeight: "900", fontSize: 12 },

//   logo: { width: 68, height: 68, borderRadius: 12, marginLeft: 12 },
//   logoPlaceholder: {
//     width: 68,
//     height: 68,
//     borderRadius: 12,
//     backgroundColor: "#111",
//     justifyContent: "center",
//     alignItems: "center",
//     marginLeft: 12,
//   },
//   logoLetter: { color: "#fff", fontSize: 22, fontWeight: "900" },

//   noText: { textAlign: "center", marginTop: 20, color: "#777", fontWeight: "700" },

//   navbar: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     height: 65,
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderColor: "#eee",
//     position: "absolute",
//     bottom: 0,
//     left: 0,
//     right: 0,
//   },
//   navItem: { alignItems: "center", justifyContent: "center" },
//   navText: { fontSize: 12, marginTop: 3, fontWeight: "700" },
//   btnContainer: { flexDirection: "column", flex: 1, gap: 8 },
// btn: { width: "100%",}

// });

import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { SafeAreaView } from "react-native-safe-area-context";
import BASE_URL from "../../components/Config";
import { useNavigation, useRoute } from "@react-navigation/native";

const CompaniesOnADSide = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const activeTab = route.name;

  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [filterTab, setFilterTab] = useState("all");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/AD/companies/analytics`);
      const data = await res.json();
      if (res.ok && data?.success) setAnalytics(data);
      else Alert.alert("Error", "Failed to load companies");
    } catch {
      Alert.alert("Error", "Network error");
    } finally {
      setLoading(false);
    }
  };

  const companies = useMemo(() => {
    const list = analytics?.companies || [];
    if (filterTab === "active") return list.filter(c => c.is_active);
    if (filterTab === "dead") return list.filter(c => !c.is_active);
    return list;
  }, [analytics, filterTab]);

  const logoUrl = (l) =>
    l ? `${BASE_URL}${l.replace(/\\/g, "/")}` : null;

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Companies</Text>
        <TouchableOpacity onPress={fetchData}>
          <Icon name="refresh" size={22} />
        </TouchableOpacity>
      </View>

      {/* FILTER TABS */}
      <View style={styles.tabs}>
        {["all", "active", "dead"].map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, filterTab === t && styles.tabActive]}
            onPress={() => setFilterTab(t)}
          >
            <Text style={[styles.tabText, filterTab === t && styles.tabTextActive]}>
              {t.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text>Loading...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {companies.map((c, i) => {
            const logo = logoUrl(c.c_logo);
            return (
              <View key={i} style={styles.card}>
                {/* TOP */}
                <View style={styles.topRow}>
                  <Text style={styles.companyName}>{c.c_name}</Text>
                  <Text style={[
                    styles.status,
                    { color: c.is_active ? "#1BA889" : "#C0392B" }
                  ]}>
                    {c.is_active ? "ACTIVE" : "DEAD"}
                  </Text>
                </View>

                <Text style={styles.info}>📧 {c.c_email || "-"}</Text>
                <Text style={styles.info}>🏢 {c.c_address || "-"}</Text>
                <Text style={styles.info}>👤 {c.c_focalperson || "-"}</Text>

                {/* BUTTONS + LOGO */}
                <View style={styles.bottomRow}>
                  <View style={styles.buttonCol}>
                    <TouchableOpacity
                      style={[styles.btn, styles.btnGreen]}
                      onPress={() =>
                        navigation.navigate("InterneeScreen", {
                          companyId: c.c_id,
                          companyName: c.c_name,
                        })
                      }
                    >
                      <Text style={styles.btnText}>View Students</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.btn, styles.btnOrange]}
                      onPress={() =>
                        navigation.navigate("InternFeedbackScreen", {
                          companyId: c.c_id,
                          companyName: c.c_name,
                        })
                      }
                    >
                      <Text style={styles.btnText}>View Feedback</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.btn, styles.btnDark]}
                      onPress={() =>
                        navigation.navigate("CompanyInternshipsScreen", {
                          companyId: c.c_id,
                          companyName: c.c_name,
                        })
                      }
                    >
                      <Text style={styles.btnText}>View Internships</Text>
                    </TouchableOpacity>
                  </View>

                  {logo ? (
                    <Image source={{ uri: logo }} style={styles.logo} />
                  ) : (
                    <View style={styles.logoPlaceholder}>
                      <Text style={styles.logoLetter}>
                        {c.c_name?.[0]?.toUpperCase()}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default CompaniesOnADSide;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row",
    padding: 14,
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "900" },

  tabs: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
  },
  tab: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#eee",
    alignItems: "center",
  },
  tabActive: { backgroundColor: "#1BA889" },
  tabText: { fontWeight: "800", color: "#333" },
  tabTextActive: { color: "#fff" },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  list: { padding: 14, paddingBottom: 40 },

  card: {
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },

  topRow: { flexDirection: "row", justifyContent: "space-between" },
  companyName: { fontSize: 16, fontWeight: "900", flex: 1 },
  status: { fontWeight: "900" },

  info: { fontSize: 12, color: "#555", marginTop: 4 },

  bottomRow: {
    flexDirection: "row",
    marginTop: 14,
    gap: 12,
  },

  buttonCol: { flex: 1, gap: 8 },

  btn: {
    width: "100%",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "900", fontSize: 13 },

  btnGreen: { backgroundColor: "#1BA889" },
  btnOrange: { backgroundColor: "#F39C12" },
  btnDark: { backgroundColor: "#111" },

  logo: { width: 70, height: 70, borderRadius: 12 },
  logoPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
  },
  logoLetter: { color: "#fff", fontSize: 24, fontWeight: "900" },
});
