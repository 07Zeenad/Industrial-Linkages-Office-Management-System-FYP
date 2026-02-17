// import React, { useCallback, useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   FlatList,
//   ActivityIndicator,
//   Alert,
//   Image,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import BASE_URL from '../../components/Config';

// const PendingCompaniesApprovalScreen = ({ navigation }) => {
//   const [loading, setLoading] = useState(true);
//   const [approvingId, setApprovingId] = useState(null);
//   const [companies, setCompanies] = useState([]);

//   const fetchPending = useCallback(async () => {
//     try {
//       setLoading(true);

//       const res = await fetch(`${BASE_URL}/api/auth/ad/companies/pending`);
//       const text = await res.text();
//       const data = text ? JSON.parse(text) : null;

//       if (!res.ok || !data?.success) {
//         throw new Error(data?.message || 'Failed to load pending companies');
//       }

//       setCompanies(Array.isArray(data.data) ? data.data : []);
//     } catch (e) {
//       Alert.alert('Error', e.message || 'Failed to load companies');
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchPending();
//   }, [fetchPending]);

//   const approveCompany = async (companyId) => {
//     if (approvingId) return;

//     try {
//       setApprovingId(companyId);

//       const adId = await AsyncStorage.getItem('adId'); 
//       // NOTE: your login stores ad_id as "adId" already
//       // but backend expects ad_user_id (user_id). If you only have ad_id, you need user_id too.
//       // For now, we’ll send adId. Better: store user_id at login and send that.

//       if (!adId) {
//         Alert.alert('Error', 'AD session missing. Please login again.');
//         return;
//       }

//       const res = await fetch(`${BASE_URL}/api/auth/ad/companies/${companyId}/approve`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ ad_user_id: parseInt(adId, 10) }),
//       });

//       const text = await res.text();
//       const data = text ? JSON.parse(text) : null;

//       if (!res.ok || !data?.success) {
//         throw new Error(data?.message || 'Approve failed');
//       }

//       Alert.alert('Approved', 'Company approved successfully (MOU considered signed).');

//       // remove from list
//       setCompanies((prev) => prev.filter((c) => c.c_id !== companyId));
//     } catch (e) {
//       Alert.alert('Error', e.message || 'Approve failed');
//     } finally {
//       setApprovingId(null);
//     }
//   };

//   const renderItem = ({ item }) => {
//     const logoUri = item.c_logo
//       ? `${BASE_URL}${item.c_logo.startsWith('/') ? '' : '/'}${item.c_logo}`
//       : null;

//     const isApproving = approvingId === item.c_id;

//     return (
//       <View style={styles.card}>
//         <View style={styles.row}>
//           <View style={styles.logoWrap}>
//             {logoUri ? (
//               <Image source={{ uri: logoUri }} style={styles.logo} />
//             ) : (
//               <View style={styles.logoFallback}>
//                 <Text style={{ fontWeight: '900', color: '#555' }}>LOGO</Text>
//               </View>
//             )}
//           </View>

//           <View style={{ flex: 1 }}>
//             <Text style={styles.name}>{item.c_name}</Text>
//             <Text style={styles.meta}>{item.c_email}</Text>
//             <Text style={styles.meta} numberOfLines={1}>{item.c_address || 'N/A'}</Text>
//             <Text style={styles.meta}>Focal: {item.c_focalperson || 'N/A'}</Text>
//           </View>
//         </View>

//         <TouchableOpacity
//           style={[styles.approveBtn, isApproving && { opacity: 0.7 }]}
//           onPress={() => approveCompany(item.c_id)}
//           disabled={isApproving}
//           activeOpacity={0.9}
//         >
//           {isApproving ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <>
//               <Icon name="check-circle" size={20} color="#fff" />
//               <Text style={styles.approveText}>Approve (MOU Signed)</Text>
//             </>
//           )}
//         </TouchableOpacity>
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.85}>
//           <Icon name="arrow-back" size={26} color="#111" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Pending Companies</Text>
//         <TouchableOpacity onPress={fetchPending} activeOpacity={0.85}>
//           <Icon name="refresh" size={24} color="#111" />
//         </TouchableOpacity>
//       </View>

//       {loading ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#4AE9C8" />
//           <Text style={{ marginTop: 10, color: '#555' }}>Loading...</Text>
//         </View>
//       ) : companies.length === 0 ? (
//         <View style={styles.center}>
//           <Icon name="verified" size={40} color="#4AE9C8" />
//           <Text style={styles.emptyTitle}>No Pending Companies</Text>
//           <Text style={styles.emptySub}>All companies are approved.</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={companies}
//           keyExtractor={(item) => item.c_id.toString()}
//           renderItem={renderItem}
//           contentContainerStyle={{ padding: 14, paddingBottom: 30 }}
//           showsVerticalScrollIndicator={false}
//         />
//       )}
//     </SafeAreaView>
//   );
// };

// export default PendingCompaniesApprovalScreen;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#fff' },

//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//     backgroundColor: '#f9f9f9',
//   },
//   headerTitle: { fontSize: 18, fontWeight: '900', color: '#111' },

//   center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },

//   emptyTitle: { marginTop: 10, fontSize: 16, fontWeight: '900', color: '#111' },
//   emptySub: { marginTop: 6, fontSize: 12, color: '#666', fontWeight: '600', textAlign: 'center' },

//   card: {
//     backgroundColor: '#fff',
//     borderWidth: 1,
//     borderColor: '#eee',
//     borderRadius: 14,
//     padding: 12,
//     marginBottom: 12,
//     shadowColor: '#000',
//     shadowOpacity: 0.05,
//     shadowRadius: 10,
//     shadowOffset: { width: 0, height: 6 },
//     elevation: 2,
//   },
//   row: { flexDirection: 'row', gap: 12 },

//   logoWrap: { width: 56, height: 56 },
//   logo: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#eee' },
//   logoFallback: {
//     width: 56,
//     height: 56,
//     borderRadius: 12,
//     backgroundColor: '#f1f1f1',
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 1,
//     borderColor: '#e6e6e6',
//   },

//   name: { fontSize: 15, fontWeight: '900', color: '#111' },
//   meta: { fontSize: 12, color: '#666', fontWeight: '600', marginTop: 2 },

//   approveBtn: {
//     marginTop: 12,
//     backgroundColor: '#4AE9C8',
//     paddingVertical: 12,
//     borderRadius: 12,
//     alignItems: 'center',
//     justifyContent: 'center',
//     flexDirection: 'row',
//     gap: 8,
//   },
//   approveText: { color: '#fff', fontWeight: '900', fontSize: 13 },
// });


import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../../components/Config';

const PendingCompaniesApprovalScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'signed'
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);

  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [signedCompanies, setSignedCompanies] = useState([]);

  const currentList = useMemo(() => {
    return activeTab === 'pending' ? pendingCompanies : signedCompanies;
  }, [activeTab, pendingCompanies, signedCompanies]);


  const handleSendRequest = () => navigation.navigate("Task2FormMou");


  const fetchPending = useCallback(async () => {
    const res = await fetch(`${BASE_URL}/api/auth/ad/companies/pending`);
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok || !data?.success) {
      throw new Error(data?.message || 'Failed to load pending companies');
    }
    return Array.isArray(data.data) ? data.data : [];
  }, []);

  const fetchApproved = useCallback(async () => {
    const res = await fetch(`${BASE_URL}/api/auth/ad/companies/approved`);
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok || !data?.success) {
      throw new Error(data?.message || 'Failed to load approved companies');
    }
    return Array.isArray(data.data) ? data.data : [];
  }, []);

  const refreshCurrent = useCallback(async () => {
    try {
      setLoading(true);

      if (activeTab === 'pending') {
        const list = await fetchPending();
        setPendingCompanies(list);
      } else {
        const list = await fetchApproved();
        setSignedCompanies(list);
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  }, [activeTab, fetchPending, fetchApproved]);

  // initial load: load both lists once (so switching tabs is instant)
  const loadBoth = useCallback(async () => {
    try {
      setLoading(true);
      const [p, a] = await Promise.all([fetchPending(), fetchApproved()]);
      setPendingCompanies(p);
      setSignedCompanies(a);
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  }, [fetchPending, fetchApproved]);

  useEffect(() => {
    loadBoth();
  }, [loadBoth]);

  const approveCompany = async (companyId) => {
    if (approvingId) return;

    try {
      setApprovingId(companyId);

      // ✅ Use adUserId (user_id) not adId
      const adUserId = await AsyncStorage.getItem('adUserId');
      if (!adUserId) {
        Alert.alert('Error', 'AD session missing. Please login again.');
        return;
      }

      const res = await fetch(`${BASE_URL}/api/auth/ad/companies/${companyId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ad_user_id: parseInt(adUserId, 10) }),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Approve failed');
      }

      Alert.alert('Approved', 'Company approved successfully (MOU considered signed).');

      // ✅ Move company from pending -> signed list
      setPendingCompanies((prev) => prev.filter((c) => c.c_id !== companyId));

      const approvedCompany = pendingCompanies.find((c) => c.c_id === companyId);
      if (approvedCompany) {
        setSignedCompanies((prev) => [approvedCompany, ...prev]);
      }

      // optional: refresh signed list from server (clean)
      // await refreshCurrent(); // depends on activeTab
    } catch (e) {
      Alert.alert('Error', e.message || 'Approve failed');
    } finally {
      setApprovingId(null);
    }
  };

  const renderItem = ({ item }) => {
    const logoUri = item.c_logo
      ? `${BASE_URL}${item.c_logo.startsWith('/') ? '' : '/'}${item.c_logo}`
      : null;

    const isApproving = approvingId === item.c_id;

    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.logoWrap}>
    
            {logoUri ? (
              <Image source={{ uri: logoUri }} style={styles.logo} />
            ) : (
              <View style={styles.logoFallback}>
                <Text style={{ fontWeight: '900', color: '#555' }}>LOGO</Text>
              </View>
              
            )}
          </View>

          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{item.c_name}</Text>

              {activeTab === 'signed' ? (
                <View style={styles.badgeSigned}>
                  <Text style={styles.badgeText}>MOU SIGNED</Text>
                </View>
              ) : (
                <View style={styles.badgePending}>
                  <Text style={styles.badgeText}>PENDING</Text>
                </View>
              )}
            </View>

            
                          

            <Text style={styles.meta}>{item.c_email}</Text>
            <Text style={styles.meta} numberOfLines={1}>{item.c_address || 'N/A'}</Text>
            <Text style={styles.meta}>Focal: {item.c_focalperson || 'N/A'}</Text>
          </View>
        </View>

        {/* ✅ Approve button ONLY in Pending tab */}
        {activeTab === 'pending' && (
          <TouchableOpacity
            style={[styles.approveBtn, isApproving && { opacity: 0.7 }]}
            onPress={() => approveCompany(item.c_id)}
            disabled={isApproving}
            activeOpacity={0.9}
          >
            {isApproving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Icon name="check-circle" size={20} color="#fff" />
                <Text style={styles.approveText}>Approve (MOU Signed)</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.85}>
          <Icon name="arrow-back" size={26} color="#111" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Companies Approval</Text>

        <TouchableOpacity onPress={refreshCurrent} activeOpacity={0.85}>
          <Icon name="refresh" size={24} color="#111" />
        </TouchableOpacity>
      </View>
         <TouchableOpacity >
                                 onPress={() =>
                        navigation.navigate("Task2FormMou", {
                        //   companyId: c.c_id,
                        //   companyName: c.c_name,
                        })
                      }
            <Text > Send Mou Expiry Date</Text>
            {/* onPress = {handleSendRequest} */}
        </TouchableOpacity>
           

      {/* ✅ Tabs */}
      <View style={styles.tabsWrap}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'pending' && styles.tabBtnActive]}
          onPress={() => setActiveTab('pending')}
          activeOpacity={0.9}
        >
          <Text style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}>
            MOU Pending
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'signed' && styles.tabBtnActive]}
          onPress={() => setActiveTab('signed')}
          activeOpacity={0.9}
        >
          <Text style={[styles.tabText, activeTab === 'signed' && styles.tabTextActive]}>
            MOU Signed
          </Text>
        </TouchableOpacity>


      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4AE9C8" />
          <Text style={{ marginTop: 10, color: '#555' }}>Loading...</Text>
        </View>
      ) : currentList.length === 0 ? (
        <View style={styles.center}>
          <Icon name={activeTab === 'pending' ? 'hourglass-empty' : 'verified'} size={40} color="#4AE9C8" />
          <Text style={styles.emptyTitle}>
            {activeTab === 'pending' ? 'No Pending Companies' : 'No Signed Companies'}
          </Text>
          <Text style={styles.emptySub}>
            {activeTab === 'pending'
              ? 'All companies are approved.'
              : 'No company has signed MOU yet.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={currentList}
          keyExtractor={(item) => item.c_id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 14, paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
        />
     
      )}
    </SafeAreaView>
  );
};

export default PendingCompaniesApprovalScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#fff' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#f9f9f9',
  },
  headerTitle: { fontSize: 18, fontWeight: '900', color: '#111' },

  tabsWrap: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F3F3F3',
    borderWidth: 1,
    borderColor: '#E6E6E6',
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#4AE9C8',
    borderColor: '#35d8b7',
  },
  tabText: { fontWeight: '900', color: '#333', fontSize: 12 },
  tabTextActive: { color: '#fff' },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },

  emptyTitle: { marginTop: 10, fontSize: 16, fontWeight: '900', color: '#111' },
  emptySub: { marginTop: 6, fontSize: 12, color: '#666', fontWeight: '600', textAlign: 'center' },

  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  row: { flexDirection: 'row', gap: 12 },

  logoWrap: { width: 56, height: 56 },
  logo: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#eee' },
  logoFallback: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#f1f1f1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e6e6e6',
  },

  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontSize: 15, fontWeight: '900', color: '#111', flex: 1, paddingRight: 10 },
  meta: { fontSize: 12, color: '#666', fontWeight: '600', marginTop: 2 },

  badgePending: {
    backgroundColor: '#FFE8B3',
    borderWidth: 1,
    borderColor: '#FFD36B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeSigned: {
    backgroundColor: '#D7FFF6',
    borderWidth: 1,
    borderColor: '#4AE9C8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { fontSize: 10, fontWeight: '900', color: '#222' },

  approveBtn: {
    marginTop: 12,
    backgroundColor: '#4AE9C8',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  approveText: { color: '#fff', fontWeight: '900', fontSize: 13 },
   container: { flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "800", color: "#111" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBtn: { padding: 6, borderRadius: 10, backgroundColor: "#F4F6F8" },
  logo: { width: 34, height: 34, borderRadius: 17 },

  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },
  bannerTitle: { fontSize: 12, color: "#666", fontWeight: "700" },
  bannerDate: { fontSize: 16, color: "#111", fontWeight: "900", marginTop: 2 },

  summaryPill: {
    flexDirection: "row",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#F4F6F8",
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  summaryText: { fontSize: 12, fontWeight: "900", color: "#111" },

  progressBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#F4F6F8",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  progressText: { fontWeight: "900", color: "#111" },

  body: { padding: 12, flex: 1 },

  pickerWrap: {
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#fff",
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
    marginBottom: 8,
  },
  dateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    backgroundColor: "#fff",
    flex: 1,
  },
  dateText: { fontWeight: "800", color: "#111" },

  loadBtn: {
    backgroundColor: "#1BA889",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: "center",
    minWidth: 120,
  },
  loadBtnText: { color: "#fff", fontWeight: "900" },

  weekendNote: {
    marginTop: 6,
    marginBottom: 2,
    color: "#C0392B",
    fontWeight: "800",
    fontSize: 12,
    textAlign: "center",
  },

  bulkBar: {
    marginTop: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    backgroundColor: "#F4F6F8",
    gap: 10,
  },
  bulkLeft: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" },
  bulkTitle: { fontWeight: "900", color: "#111" },
  bulkChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  bulkChipText: { fontWeight: "800", color: "#111", fontSize: 12 },

  bulkRight: { flexDirection: "row", gap: 8 },
  bulkAction: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  bulkActionText: { color: "#fff", fontWeight: "900", fontSize: 12 },

  card: {
    borderWidth: 1,
    borderColor: "#E9EEF2",
    padding: 12,
    marginVertical: 7,
    borderRadius: 14,
    backgroundColor: "#fff",
  },
  cardDisabled: { opacity: 0.6 },

  cardTopRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  checkbox: { paddingTop: 2 },

  name: { fontWeight: "900", color: "#111", fontSize: 14 },
  info: { fontSize: 12, color: "#555", marginTop: 2 },
  warnSmall: { marginTop: 6, fontSize: 11, fontWeight: "900", color: "#C0392B" },

  badge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "#F4F6F8",
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  badgeText: { fontSize: 10, fontWeight: "900", color: "#111" },

  attendanceButtons: { flexDirection: "row", marginTop: 10, gap: 8 },
  btn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#fff", fontSize: 12, fontWeight: "900" },

  empty: { padding: 20, alignItems: "center" },
  emptyText: { color: "#777", fontWeight: "700", textAlign: "center" }
});
