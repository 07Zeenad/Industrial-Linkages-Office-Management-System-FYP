// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   Image,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   TextInput,
// } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import BASE_URL from "../../components/Config";

// const CompanyApplicantsScreen = ({ route, navigation }) => {
//   const { internshipId } = route.params;
//   const [applicants, setApplicants] = useState([]);
//   const [filteredApplicants, setFilteredApplicants] = useState([]);
//   const [companyLogo, setCompanyLogo] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState("");

//   // -------------------
//   // Fetch Company Logo
//   // -------------------
//   useEffect(() => {
//     const fetchCompanyLogo = async () => {
//       try {
//         const companyId = await AsyncStorage.getItem("companyId");
//         if (!companyId) return;

//         const res = await fetch(`${BASE_URL}/api/company/home/${companyId}`);
//         const data = await res.json();

//         if (data?.c_logo) {
//           const logoUrl = data.c_logo.includes("/Uploads/")
//             ? `${BASE_URL}${data.c_logo.startsWith("/") ? "" : "/"}${data.c_logo}`
//             : `${BASE_URL}/${data.c_logo}`;
//           setCompanyLogo(logoUrl.replace(/\\/g, "/"));
//         }
//       } catch (error) {
//         console.log("❌ Error fetching company logo:", error);
//       }
//     };

//     fetchCompanyLogo();
//   }, []);

//   // -------------------
//   // Fetch Applicants
//   // -------------------
//   useEffect(() => {
//     const fetchApplicants = async () => {
//       try {
//         const res = await fetch(
//           `${BASE_URL}/api/company/internship/applicants/${internshipId}`
//         );
//         const data = await res.json();

//         if (Array.isArray(data)) {
//           setApplicants(data);
//           setFilteredApplicants(data);
//         } else {
//           setApplicants([]);
//           setFilteredApplicants([]);
//         }
//       } catch (err) {
//         console.log(err);
//         Alert.alert("Error", "Failed to load applicants.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     // Call async fetch but UI already rendered
//     fetchApplicants();
//   }, [internshipId]);

//   // -------------------
//   // Search filter
//   // -------------------
//   useEffect(() => {
//     if (!search.trim()) {
//       setFilteredApplicants(applicants);
//     } else {
//       const lower = search.toLowerCase();
//       const filtered = applicants.filter(
//         (item) =>
//           item.FullName?.toLowerCase().includes(lower) ||
//           item.s_email?.toLowerCase().includes(lower)
//       );
//       setFilteredApplicants(filtered);
//     }
//   }, [search, applicants]);

//   // -------------------
//   // Remove Applicant
//   // -------------------
//   const removeApplicant = (regNo, fullName) => {
//     Alert.alert(
//       "Confirm Removal",
//       `Are you sure you want to remove ${fullName}?`,
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Remove",
//           style: "destructive",
//           onPress: async () => {
//             try {
//               const res = await fetch(
//                 `${BASE_URL}/api/company/internship/remove-applicant?jobintern_id=${internshipId}&regNo=${regNo}`,
//                 { method: "DELETE" }
//               );
//               const data = await res.json();
//               Alert.alert("Removed", data.message);

//               // Remove locally
//               setApplicants(prev => prev.filter(a => a.Reg_No !== regNo));
//               setFilteredApplicants(prev =>
//                 prev.filter(a => a.Reg_No !== regNo)
//               );
//             } catch (err) {
//               console.log(err);
//               Alert.alert("Error", "Failed to remove applicant.");
//             }
//           },
//         },
//       ]
//     );
//   };

//   // -------------------
//   // Render Applicant Card
//   // -------------------
//   const renderApplicant = ({ item }) => {
//     const imgUri = item.s_profilepic
//       ? `${BASE_URL}${item.s_profilepic.startsWith("/") ? "" : "/"}${item.s_profilepic}`.replace(/\\/g, "/")
//       : `${BASE_URL}/Uploads/default-profile.png`;

//     return (
//       <View style={styles.card}>
//         <View style={styles.row}>
//           <View style={{ flex: 1, marginRight: 10 }}>
//             <Text style={styles.name}>{item.FullName}</Text>
//             <Text style={styles.info}>Email: {item.s_email}</Text>
//             <Text style={styles.info}>Domicile: {item.DOMICILE}</Text>
//             <Text style={styles.info}>CGPA: {item.CGPA}</Text>
//             <Text style={styles.info}>
//               Applied On: {item.apply_date?.split("T")[0]}
//             </Text>
//           </View>

//           <Image
//             source={{ uri: imgUri }}
//             style={styles.profilePic}
//             onError={() => console.log("Image load failed:", imgUri)}
//           />
//         </View>

//         <View style={styles.btnRow}>
//           <TouchableOpacity
//             style={styles.btn}
//             onPress={() =>
//               navigation.navigate("StudentPortfolioScreen", {
//                 regNo: item.Reg_No,
//               })
//             }
//           >
//             <Text style={styles.btnText}>View Portfolio</Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[styles.btn, { backgroundColor: "red" }]}
//             onPress={() => removeApplicant(item.Reg_No, item.FullName)}
//           >
//             <Text style={styles.btnText}>Remove</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#000" />
//         </TouchableOpacity>

//         <Text style={styles.headerTitle}>Applicants</Text>

//         {companyLogo ? (
//           <Image source={{ uri: companyLogo }} style={styles.logo} />
//         ) : (
//           <View style={styles.logoPlaceholder}>
//             <Icon name="business" size={24} color="#777" />
//           </View>
//         )}
//       </View>

//       {/* Search */}
//       <View style={styles.searchContainer}>
//         <Icon name="search" size={20} color="#999" />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search Applicants..."
//           placeholderTextColor="#999"
//           value={search}
//           onChangeText={setSearch}
//         />
//       </View>

//       {/* Applicants List or Loader */}
//       {loading ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#4AE9C8" />
//           <Text style={{ marginTop: 8 }}>Loading applicants...</Text>
//         </View>
//       ) : filteredApplicants.length > 0 ? (
//         <FlatList
//           data={filteredApplicants}
//           renderItem={renderApplicant}
//           keyExtractor={(item, i) => i.toString()}
//           contentContainerStyle={{ paddingBottom: 80 }}
//         />
//       ) : (
//         <View style={styles.center}>
//           <Text style={{ color: "#888" }}>No applicants found.</Text>
//         </View>
//       )}

//       {/* Bottom Schedule Button */}
//       {filteredApplicants.length > 0 && (
//         <TouchableOpacity
//           style={styles.scheduleBtn}
//           onPress={() =>
//             navigation.navigate("BulkInterviewScreen", { internshipId })
//           }
//         >
//           <Text style={styles.scheduleText}>Schedule Interview for All</Text>
//         </TouchableOpacity>
//       )}
//     </View>
//   );
// };

// export default CompanyApplicantsScreen;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 10 },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },

//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginTop: 15,
//     marginBottom: 5,
//   },
//   headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },

//   logo: {
//     width: 45,
//     height: 45,
//     borderRadius: 22.5,
//     borderWidth: 1.5,
//     borderColor: "#4AE9C8",
//   },
//   logoPlaceholder: {
//     width: 45,
//     height: 45,
//     borderRadius: 22.5,
//     backgroundColor: "#f0f0f0",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F5F5F5",
//     borderRadius: 25,
//     height: 45,
//     marginBottom: 10,
//     paddingHorizontal: 12,
//   },
//   searchInput: {
//     flex: 1,
//     paddingLeft: 10,
//     fontSize: 14,
//     color: "#000",
//   },

//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 15,
//     padding: 12,
//     marginVertical: 8,
//     borderWidth: 1,
//     borderColor: "#e0e0e0",
//     shadowColor: "#000",
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//     elevation: 2,
//   },
//   row: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   profilePic: {
//     width: 97,
//     height: 97,
//     borderRadius: 12,
//     borderWidth: 1.5,
//     borderColor: "black",
//   },
//   name: { fontSize: 16, fontWeight: "700", color: "#222" },
//   info: { color: "#555", fontSize: 13, marginTop: 2 },
//   btnRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 10,
//   },
//   btn: {
//     flex: 1,
//     backgroundColor: "#4AE9C8",
//     marginHorizontal: 4,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   btnText: {
//     color: "#fff",
//     textAlign: "center",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   scheduleBtn: {
//     position: "absolute",
//     bottom: 15,
//     left: 15,
//     right: 15,
//     backgroundColor: "#4AE9C8",
//     borderRadius: 15,
//     padding: 14,
//   },
//   scheduleText: {
//     textAlign: "center",
//     color: "#fff",
//     fontWeight: "bold",
//     fontSize: 16,
//   },
// });

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  Pressable,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "../../components/Config";

const CompanyApplicantsScreen = ({ route, navigation }) => {
  const { internshipId } = route.params;

  const [applicants, setApplicants] = useState([]);
  const [filteredApplicants, setFilteredApplicants] = useState([]);
  const [scheduledRegNos, setScheduledRegNos] = useState([]); // ✅ Already scheduled
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Bulk selection
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState(new Set());
  const [menuOpen, setMenuOpen] = useState(false);

  const selectedCount = selected.size;

  // Fetch applicants
  useEffect(() => {
    const fetchApplicants = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${BASE_URL}/api/company/internship/applicants/${internshipId}`);
        const data = await res.json();

        if (Array.isArray(data)) {
          // ✅ Filter out already scheduled students
          const filteredData = data.filter((a) => !scheduledRegNos.includes(a.Reg_No));
          setApplicants(filteredData);
          setFilteredApplicants(filteredData);
        } else {
          setApplicants([]);
          setFilteredApplicants([]);
        }
      } catch (err) {
        console.log(err);
        Alert.alert("Error", "Failed to load applicants.");
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, [internshipId, scheduledRegNos]);

  // Search filter
  useEffect(() => {
    if (!search.trim()) setFilteredApplicants(applicants);
    else {
      const lower = search.toLowerCase();
      const filtered = applicants.filter(
        (item) =>
          item.FullName?.toLowerCase().includes(lower) ||
          item.s_email?.toLowerCase().includes(lower) ||
          item.Reg_No?.toLowerCase().includes(lower)
      );
      setFilteredApplicants(filtered);
    }
  }, [search, applicants]);

  // Keep selection valid
  useEffect(() => {
    if (!selectMode) return;
    const valid = new Set(applicants.map(a => a.Reg_No));
    setSelected(prev => {
      const next = new Set();
      prev.forEach(r => { if (valid.has(r)) next.add(r); });
      return next;
    });
  }, [applicants, selectMode]);

  // Remove applicant
  const removeApplicant = (regNo, fullName) => {
    Alert.alert("Confirm Removal", `Are you sure you want to remove ${fullName}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await fetch(
              `${BASE_URL}/api/company/internship/remove-applicant?jobintern_id=${internshipId}&regNo=${regNo}`,
              { method: "DELETE" }
            );
            const data = await res.json();
            Alert.alert("Removed", data.message || "Applicant removed.");

            setApplicants(prev => prev.filter(a => a.Reg_No !== regNo));
            setFilteredApplicants(prev => prev.filter(a => a.Reg_No !== regNo));

            setSelected(prev => {
              const next = new Set(prev);
              next.delete(regNo);
              return next;
            });
          } catch (err) {
            console.log(err);
            Alert.alert("Error", "Failed to remove applicant.");
          }
        },
      },
    ]);
  };

  // Bulk selection helpers
  const toggleSelectMode = () => {
    setMenuOpen(false);
    setSelectMode(prev => {
      if (prev) setSelected(new Set()); // clear when turning off
      return !prev;
    });
  };

  const toggleStudent = (regNo) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(regNo)) next.delete(regNo);
      else next.add(regNo);
      return next;
    });
  };

  const selectAllFiltered = () => {
    setMenuOpen(false);
    setSelectMode(true);
    setSelected(new Set(filteredApplicants.map(a => a.Reg_No)));
  };

  const clearSelection = () => {
    setMenuOpen(false);
    setSelected(new Set());
  };

  // Schedule actions
  const goBulkSchedule = () => {
    navigation.navigate("BulkInterviewScreen", {
      internshipId,
      onScheduled: (regNos) => {
        setScheduledRegNos(prev => [...prev, ...regNos]);
        setSelected(new Set());
        setSelectMode(false);
      },
    });
  };

  const goSelectedSchedule = () => {
    if (selectedCount === 0) {
      Alert.alert("No Selection", "Select at least one student to schedule.");
      return;
    }

    navigation.navigate("BulkInterviewScreen", {
      internshipId,
      selectedRegNos: Array.from(selected),
      onScheduled: (regNos) => {
        setScheduledRegNos(prev => [...prev, ...regNos]);
        setSelected(new Set());
        setSelectMode(false);
      },
    });
  };

  // Render applicant
  const renderApplicant = ({ item }) => {
    const imgUri = item.s_profilepic
      ? `${BASE_URL}${item.s_profilepic.replace(/\\/g, "/")}`
      : `${BASE_URL}/Uploads/default-profile.png`;

    const checked = selected.has(item.Reg_No);

    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={styles.name}>{item.FullName}</Text>
            <Text style={styles.info}>Reg No: {item.Reg_No}</Text>
            <Text style={styles.info}>Email: {item.s_email}</Text>
          </View>

          <View style={styles.rightCol}>
            <Image source={{ uri: imgUri }} style={styles.profilePic} />

            {selectMode && (
              <TouchableOpacity
                style={[styles.checkWrap, checked && styles.checkWrapActive]}
                onPress={() => toggleStudent(item.Reg_No)}
                activeOpacity={0.85}
              >
                <Icon name={checked ? "check" : "check-box-outline-blank"} size={22} color={checked ? "#0F5132" : "#666"} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => navigation.navigate("StudentPortfolioScreen", { regNo: item.Reg_No })}
          >
            <Text style={styles.btnText}>View Portfolio</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: "#dc3545" }]}
            onPress={() => removeApplicant(item.Reg_No, item.FullName)}
          >
            <Text style={styles.btnText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Icon name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Applicants</Text>

        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setMenuOpen(true)} style={styles.headerBtn}>
            <Icon name="checklist" size={22} color={selectMode ? "#0F5132" : "#111"} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bulk status bar */}
      {selectMode && (
        <View style={styles.bulkBar}>
          <Text style={styles.bulkText}>Selection Mode • {selectedCount} selected</Text>
          <TouchableOpacity onPress={clearSelection} style={styles.bulkMiniBtn}>
            <Text style={styles.bulkMiniText}>Clear</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Search */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search Applicants..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4AE9C8" />
          <Text style={{ marginTop: 8, color: "#444" }}>Loading applicants...</Text>
        </View>
      ) : filteredApplicants.length > 0 ? (
        <FlatList
          data={filteredApplicants}
          renderItem={renderApplicant}
          keyExtractor={(item) => item.Reg_No}
          contentContainerStyle={{ paddingBottom: 120 }}
        />
      ) : (
        <View style={styles.center}>
          <Text style={{ color: "#888" }}>No applicants found.</Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.scheduleBtn}
        onPress={selectMode ? goSelectedSchedule : goBulkSchedule}
      >
        <Text style={styles.scheduleText}>
          {selectMode ? `Schedule Selected (${selectedCount})` : "Schedule Interview for All"}
        </Text>
      </TouchableOpacity>

      {/* Bulk menu modal */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setMenuOpen(false)}>
          <Pressable style={styles.menuCard}>
            <Text style={styles.menuTitle}>Bulk Actions</Text>

            <TouchableOpacity style={styles.menuItem} onPress={toggleSelectMode}>
              <Icon name={selectMode ? "toggle-on" : "toggle-off"} size={24} color="#111" />
              <Text style={styles.menuText}>{selectMode ? "Exit Selection Mode" : "Enable Selection Mode"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={selectAllFiltered}>
              <Icon name="done-all" size={22} color="#111" />
              <Text style={styles.menuText}>Select All (Filtered)</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={clearSelection}>
              <Icon name="clear" size={22} color="#111" />
              <Text style={styles.menuText}>Clear Selection</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default CompanyApplicantsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 12 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14, marginBottom: 8 },
  headerBtn: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#F3F3F3", borderWidth: 1, borderColor: "#E8E8E8" },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#111" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },

  bulkBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#F6FFFB", borderWidth: 1, borderColor: "#CDEFE3", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14, marginBottom: 10 },
  bulkText: { color: "#0F5132", fontWeight: "800" },
  bulkMiniBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, backgroundColor: "#E9FFF7", borderWidth: 1, borderColor: "#BFE9D8" },
  bulkMiniText: { color: "#0F5132", fontWeight: "800" },

  searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#F5F5F5", borderRadius: 25, height: 45, marginBottom: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: "#EEE" },
  searchInput: { flex: 1, paddingLeft: 10, fontSize: 14, color: "#000" },

  card: { backgroundColor: "#fff", borderRadius: 16, padding: 12, marginVertical: 8, borderWidth: 1, borderColor: "#e9e9e9", shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 10, elevation: 2 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rightCol: { alignItems: "flex-end", gap: 10 },
  profilePic: { width: 94, height: 94, borderRadius: 14, borderWidth: 1, borderColor: "#111" },

  checkWrap: { width: 34, height: 34, borderRadius: 12, borderWidth: 1, borderColor: "#E4E4E4", backgroundColor: "#F7F7F7", alignItems: "center", justifyContent: "center" },
  checkWrapActive: { backgroundColor: "#E6FFF4", borderColor: "#BFE9D8" },

  name: { fontSize: 15, fontWeight: "900", color: "#111" },
  info: { color: "#555", fontSize: 13, marginTop: 3 },

  btnRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 12 },
  btn: { flex: 1, backgroundColor: "#4AE9C8", marginHorizontal: 4, paddingVertical: 10, borderRadius: 12 },
  btnText: { color: "#fff", textAlign: "center", fontWeight: "800", fontSize: 13 },

  scheduleBtn: { position: "absolute", bottom: 14, left: 14, right: 14, backgroundColor: "#2F2F2F", borderRadius: 16, paddingVertical: 14, borderWidth: 1, borderColor: "#222" },
  scheduleText: { textAlign: "center", color: "#fff", fontWeight: "900", fontSize: 15, letterSpacing: 0.2 },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-start", alignItems: "flex-end", paddingTop: Platform.OS === "ios" ? 70 : 60, paddingRight: 12 },
  menuCard: { width: 260, backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#EAEAEA", padding: 12 },
  menuTitle: { fontWeight: "900", color: "#111", marginBottom: 10, fontSize: 14 },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 12 },
  menuText: { fontWeight: "800", color: "#111" },
});
