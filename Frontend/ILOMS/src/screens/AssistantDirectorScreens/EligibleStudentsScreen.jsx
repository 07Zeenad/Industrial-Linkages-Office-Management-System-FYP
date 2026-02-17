// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ActivityIndicator,
//   FlatList,
//   TextInput,
//   SafeAreaView,
//   Alert,
// } from 'react-native';
// import { Picker } from '@react-native-picker/picker';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import axios from 'axios';
// import BASE_URL from '../../components/Config';
// import { useNavigation } from '@react-navigation/native';

// const EligibleStudentsScreen = () => {
//   const navigation = useNavigation();
//   const [students, setStudents] = useState([]); // filtered students by semester
//   const [allStudents, setAllStudents] = useState([]); // store all data for re-filtering
//   const [selectedSemester, setSelectedSemester] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [searchText, setSearchText] = useState('');
//   const [activeIndex, setActiveIndex] = useState(1);

//   const tabs = [
//     { icon: 'home', label: 'Home', screen: 'AssistantDirectorHomeScreen' },
//     { icon: 'school', label: 'Students', screen: 'EligibleStudentsScreen' },
//     { icon: 'business', label: 'Companies', screen: 'CompaniesOnADSide' },
//   ];

//   // Fetch students by semester
//   const fetchStudentsBySemester = async () => {
//     if (!selectedSemester) {
//       Alert.alert('Select Semester', 'Please select a semester first.');
//       return;
//     }
//     setLoading(true);
//     try {
//       const res = await axios.get(`${BASE_URL}/api/AD/GetEligibleStudents`);
//       if (res.data.Status === 'Success') {
//         const filtered = res.data.Data.filter(
//           (s) => s.SemesterNumber === parseInt(selectedSemester)
//         );
//         setStudents(filtered);
//         setAllStudents(filtered); // store for name/RegNo search
//         setSearchText('');
//       } else {
//         setStudents([]);
//         setAllStudents([]);
//       }
//     } catch (error) {
//       console.log('Error fetching students:', error);
//       Alert.alert('Error', 'Failed to fetch student data.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Search by Name / RegNo dynamically
//   const handleSearch = (text) => {
//     setSearchText(text);
//     const lowerText = text.toLowerCase();
//     const filtered = allStudents.filter(
//       (s) =>
//         (s.FullName && s.FullName.toLowerCase().includes(lowerText)) ||
//         (s.Reg_No && s.Reg_No.toLowerCase().includes(lowerText))
//     );
//     setStudents(filtered);
//   };

//   const handleTabPress = (index, screen) => {
//     setActiveIndex(index);
//     if (screen) navigation.navigate(screen);
//   };

//   const getStatusColor = (status) => {
//     switch (status) {
//       case 'not_started':
//         return '#888'; // gray
//       case 'ongoing':
//         return '#007bff'; // blue
//       case 'completed':
//         return '#28a745'; // green
//       default:
//         return '#888';
//     }
//   };

//   const renderStudent = ({ item }) => (
//     <View style={styles.card}>
//       <View style={styles.cardRow}>
//         <View style={{ flex: 1 }}>
//           <Text style={styles.name}>{item.FullName}</Text>
//           <Text style={styles.info}>Reg No: {item.Reg_No}</Text>
//           <Text style={styles.info}>Start Semester: {item.StartSemester}</Text>
//           <Text style={styles.info}>Current Semester: {item.CurrentSemester}</Text>
//           <Text style={styles.info}>Semester No: {item.SemesterNumber}</Text>
//         </View>
//         <View style={styles.statusBadge}>
//           <Text style={[styles.statusText, { color: getStatusColor(item.InternshipStatus) }]}>
//             {item.InternshipStatus.replace('_', ' ').toUpperCase()}
//           </Text>
//         </View>
//       </View>
//     </View>
//   );

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={28} color="#333" />
//         </TouchableOpacity>
//         <Text style={styles.title}>Eligible Students</Text>
//         <View style={styles.profilePlaceholder}>
//           <Text style={styles.profileInitial}>AD</Text>
//         </View>
//       </View>

//       {/* Semester Picker + Search Button */}
//       <View style={styles.filterRow}>
//         <Text style={styles.filterLabel}>Semester:</Text>
//         <View style={styles.pickerWrapper}>
//           <Picker
//             selectedValue={selectedSemester}
//             onValueChange={(value) => setSelectedSemester(value)}
//             style={styles.picker}
//           >
//             <Picker.Item label="Select Semester" value={null} />
//             {[5, 6, 7, 8, 9, 10].map((sem) => (
//               <Picker.Item key={sem} label={`${sem}`} value={sem} />
//             ))}
//           </Picker>
//         </View>
//         <TouchableOpacity style={styles.searchBtn} onPress={fetchStudentsBySemester}>
//           <Icon name="search" size={22} color="#fff" />
//           <Text style={styles.searchBtnText}>Search</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Name / RegNo dynamic search */}
//       {students.length > 0 && (
//         <View style={styles.searchRow}>
//           <TextInput
//             placeholder="Search by Name or Reg No"
//             style={styles.searchInput}
//             value={searchText}
//             onChangeText={handleSearch}
//             placeholderTextColor="#555"
//           />
//         </View>
//       )}

//       {/* Student List */}
//       {loading ? (
//         <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 40 }} />
//       ) : students.length === 0 ? (
//         <Text style={styles.noData}>Select a semester and tap Search.</Text>
//       ) : (
//         <FlatList
//           data={students}
//           keyExtractor={(item) => item.Reg_No}
//           renderItem={renderStudent}
//           contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 80 }}
//         />
//       )}

//       {/* Bottom Navbar */}
//       <View style={styles.navbar}>
//         {tabs.map((tab, index) => {
//           const isActive = index === activeIndex;
//           return (
//             <TouchableOpacity
//               key={index}
//               style={styles.navItem}
//               onPress={() => handleTabPress(index, tab.screen)}
//             >
//               <Icon name={tab.icon} size={26} color={isActive ? '#007bff' : '#555'} />
//               <Text style={[styles.navText, { color: isActive ? '#007bff' : '#333' }]}>
//                 {tab.label}
//               </Text>
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     </SafeAreaView>
//   );
// };

// export default EligibleStudentsScreen;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#fff' },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#ddd',
//     backgroundColor: '#f9f9f9',
//   },
//   title: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center' },
//   profilePlaceholder: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: '#4AE9C8',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   profileInitial: { color: '#fff', fontWeight: 'bold' },

//   // Semester filter row
//   filterRow: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//   },
//   filterLabel: { fontSize: 16, color: '#333', fontWeight: '500', marginTop: 12 },
//   pickerWrapper: {
//     flex: 1,
//     borderWidth: 1,
//     borderColor: '#ccc',
//     borderRadius: 8,
//     marginHorizontal: 10,
//     overflow: 'hidden',
//     height: 50,
//     justifyContent: 'center',
//   },
//   picker: { height: 50, color: '#000' },

//   searchBtn: {
//     flexDirection: 'row',
//     backgroundColor: '#007bff',
//     paddingVertical: 8,
//     paddingHorizontal: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginTop: 4,
//   },
//   searchBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 4 },

//   // Name / RegNo search
//   searchRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingBottom: 10,
//   },
//   searchInput: {
//     flex: 1,
//     borderWidth: 1,
//     borderColor: '#ccc',
//     borderRadius: 8,
//     height: 45,
//     paddingHorizontal: 12,
//     fontSize: 14,
//     marginRight: 10,
//   },

//   card: {
//     backgroundColor: '#f8f8f8',
//     padding: 16,
//     borderRadius: 10,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: '#ddd',
//   },
//   cardRow: { flexDirection: 'row', alignItems: 'center' },
//   name: { fontSize: 16, fontWeight: 'bold', color: '#007bff' },
//   info: { fontSize: 14, color: '#555', marginTop: 2 },

//   statusBadge: { marginLeft: 12, justifyContent: 'center', alignItems: 'flex-end' },
//   statusText: { fontWeight: '700', fontSize: 14 },

//   noData: { textAlign: 'center', marginTop: 30, color: '#777' },

//   navbar: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     alignItems: 'center',
//     height: 65,
//     backgroundColor: '#f1f1f1',
//     borderTopWidth: 1,
//     borderTopColor: '#ddd',
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     paddingBottom: 6,
//   },
//   navItem: { alignItems: 'center' },
//   navText: { fontSize: 12, marginTop: 3 },
// });



import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  TextInput,
  SafeAreaView,
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import Icon from "react-native-vector-icons/MaterialIcons";
import axios from "axios";
import BASE_URL from "../../components/Config";
import { useNavigation } from "@react-navigation/native";

const EligibleStudentsScreen = () => {
  const navigation = useNavigation();

  const [students, setStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);

  const [selectedSemester, setSelectedSemester] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState("all");

  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [summary, setSummary] = useState(null);
  const [filteredCount, setFilteredCount] = useState(0); // ✅ Count: X

  const gradeEnabled = useMemo(() => {
    return (
      selectedStatus === "all" ||
      selectedStatus === "completed" ||
      selectedStatus === "not_completed"
    );
  }, [selectedStatus]);

  const fetchStudents = async () => {
    if (!selectedSemester) {
      Alert.alert("Select Semester", "Please select semester (5+).");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/task/GetEligibleStudentsByStatus`, {
        params: {
          status: selectedStatus,
          semesterNumber: selectedSemester,
          grade: gradeEnabled ? selectedGrade : "all",
          page: 1,
          pageSize: 500,
        },
      });

      if (res.data?.Status === "Success") {
        const list = res.data.Data || [];
        setStudents(list);
        setAllStudents(list);
        setSummary(res.data.Summary || null);
        setFilteredCount(res.data.TotalCount || list.length); // ✅
        setSearchText("");
      } else {
        setStudents([]);
        setAllStudents([]);
        setSummary(null);
        setFilteredCount(0);
      }
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "Failed to fetch student data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearchText(text);
    const q = text.trim().toLowerCase();

    if (!q) {
      setStudents(allStudents);
      return;
    }

    const filtered = allStudents.filter((s) => {
      const name = (s.FullName || "").toLowerCase();
      const reg = (s.Reg_No || "").toLowerCase();
      const title = (s.ApplicationDetails?.internship_title || "").toLowerCase();
      const comp = (s.ApplicationDetails?.company_name || "").toLowerCase();
      const grade = (s.ApplicationDetails?.internship_grade || "").toLowerCase(); // ✅
      return name.includes(q) || reg.includes(q) || title.includes(q) || comp.includes(q) || grade.includes(q);
    });

    setStudents(filtered);
  };

  const getStatusColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "not_applied": return "#F39C12";
      case "applied": return "#555";
      case "joined": return "#8E44AD";
      case "ongoing": return "#007bff";
      case "completed": return "#1BA889";
      case "not_completed": return "#C0392B";
      default: return "#888";
    }
  };

  const openDetails = (application) => {
    if (!application) {
      Alert.alert("No Details", "This student has not applied for any internship.");
      return;
    }
    setSelectedApplication(application);
    setModalVisible(true);
  };

  const renderStudent = ({ item }) => {
    const app = item.ApplicationDetails;

    return (
      <View style={styles.card}>
        <View style={styles.cardRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.FullName}</Text>
            <Text style={styles.info}>Reg No: {item.Reg_No}</Text>
            <Text style={styles.info}>Semester No: {item.SemesterNumber}</Text>

            {app?.internship_title ? (
              <View style={styles.detailBox}>
                <Text style={styles.detailLine}>
                  Internship: <Text style={styles.bold}>{app.internship_title}</Text>
                </Text>
                <Text style={styles.detailLine}>
                  Company: <Text style={styles.bold}>{app.company_name || "-"}</Text>
                </Text>

                {(item.InternshipStatus === "completed" || item.InternshipStatus === "not_completed") && (
                  <>
                    <Text style={styles.detailLine}>
                      Grade: <Text style={styles.bold}>{app.internship_grade || "-"}</Text>
                    </Text>

                    {!!app.internship_remarks && (
                      <Text style={styles.detailLine}>
                        Remarks: <Text style={styles.bold}>{app.internship_remarks}</Text>
                      </Text>
                    )}
                  </>
                )}
              </View>
            ) : (
              <Text style={styles.infoMuted}>No internship record.</Text>
            )}
          </View>

          <View style={styles.rightCol}>
            <View style={styles.statusBadge}>
              <Text style={[styles.statusText, { color: getStatusColor(item.InternshipStatus) }]}>
                {String(item.InternshipStatus || "-").replace("_", " ").toUpperCase()}
              </Text>
            </View>

            <TouchableOpacity style={styles.detailsBtn} onPress={() => openDetails(item.ApplicationDetails)}>
              <Icon name="info" size={22} color="#111" />
              <Text style={styles.detailsText}>Details</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const statusLabel = selectedStatus.replace("_", " ").toUpperCase();

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#111" />
        </TouchableOpacity>
        <Text style={styles.title}>Eligible Students</Text>
        <TouchableOpacity onPress={fetchStudents} style={styles.refreshBtn}>
          <Icon name="refresh" size={22} color="#111" />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filterBlock}>
        <View style={styles.row}>
          <Text style={styles.filterLabel}>Semester</Text>
          <View style={styles.pickerWrapper}>
            <Picker selectedValue={selectedSemester} onValueChange={(v) => setSelectedSemester(v)}>
              <Picker.Item label="Select (5+)" value={null} />
              {[5, 6, 7, 8, 9, 10].map((sem) => (
                <Picker.Item key={sem} label={`${sem}`} value={sem} />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.row}>
          <Text style={styles.filterLabel}>Status</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={selectedStatus}
              onValueChange={(v) => {
                setSelectedStatus(v);
                if (!(v === "all" || v === "completed" || v === "not_completed")) setSelectedGrade("all");
              }}
            >
              <Picker.Item label="All" value="all" />
              <Picker.Item label="Not Applied" value="not_applied" />
              <Picker.Item label="Applied" value="applied" />
              <Picker.Item label="Joined" value="joined" />
              <Picker.Item label="Ongoing" value="ongoing" />
              <Picker.Item label="Completed" value="completed" />
              <Picker.Item label="Not Completed" value="not_completed" />
            </Picker>
          </View>
        </View>

        <View style={styles.row}>
          <Text style={styles.filterLabel}>Grade</Text>
          <View style={[styles.pickerWrapper, !gradeEnabled && { opacity: 0.5 }]}>
            <Picker
              enabled={gradeEnabled}
              selectedValue={selectedGrade}
              onValueChange={(v) => setSelectedGrade(v)}
            >
              <Picker.Item label="All" value="all" />
              <Picker.Item label="A+" value="A+" />
              <Picker.Item label="A" value="A" />
              <Picker.Item label="B" value="B" />
              <Picker.Item label="C" value="C" />
              <Picker.Item label="D" value="D" />
              <Picker.Item label="F" value="F" />
            </Picker>
          </View>
        </View>

        <TouchableOpacity style={styles.searchBtn} onPress={fetchStudents}>
          <Icon name="search" size={20} color="#fff" />
          <Text style={styles.searchBtnText}>Load</Text>
        </TouchableOpacity>
      </View>

      {/* ✅ Count bar */}
      {!!selectedSemester && (
        <View style={styles.countBar}>
          <Text style={styles.countText}>
            Semester: <Text style={styles.bold2}>{selectedSemester}</Text> | Status:{" "}
            <Text style={styles.bold2}>{statusLabel}</Text>
            {gradeEnabled && selectedGrade !== "all" ? (
              <>
                {" "} | Grade: <Text style={styles.bold2}>{selectedGrade}</Text>
              </>
            ) : null}
            {" "} | Count: <Text style={styles.bold2}>{filteredCount}</Text>
          </Text>
        </View>
      )}

      {/* Search */}
      {students.length > 0 && (
        <View style={styles.searchRow}>
          <Icon name="search" size={18} color="#666" />
          <TextInput
            placeholder="Search name / regNo / internship / company / grade"
            style={styles.searchInput}
            value={searchText}
            onChangeText={handleSearch}
            placeholderTextColor="#777"
          />
        </View>
      )}

      {/* List */}
      {loading ? (
        <ActivityIndicator size="large" color="#1BA889" style={{ marginTop: 40 }} />
      ) : students.length === 0 ? (
        <Text style={styles.noData}>Select filters and tap Load.</Text>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item.Reg_No}
          renderItem={renderStudent}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }}
        />
      )}

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>Internship Details</Text>
              {selectedApplication ? (
                Object.keys(selectedApplication).map((key) => (
                  <Text key={key} style={styles.modalText}>
                    {key}: {selectedApplication[key] ?? "N/A"}
                  </Text>
                ))
              ) : (
                <Text>No details available</Text>
              )}
              <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default EligibleStudentsScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },
  title: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "900", color: "#111" },
  refreshBtn: { padding: 6, borderRadius: 10, backgroundColor: "#F4F6F8" },

  filterBlock: { paddingHorizontal: 16, paddingTop: 12, gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  filterLabel: { width: 70, fontWeight: "900", color: "#111" },
  pickerWrapper: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#fff",
    height: 50,
    justifyContent: "center",
  },
  searchBtn: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    backgroundColor: "#1BA889",
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: "center",
  },
  searchBtnText: { color: "#fff", fontWeight: "900" },

  countBar: {
    marginTop: 10,
    marginHorizontal: 16,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    backgroundColor: "#F4F6F8",
  },
  countText: { color: "#333", fontWeight: "800", fontSize: 12 },
  bold2: { color: "#111", fontWeight: "900" },

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 10,
  },
  searchInput: { flex: 1, fontWeight: "800", color: "#111" },

  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  cardRow: { flexDirection: "row", gap: 10 },
  name: { fontSize: 15, fontWeight: "900", color: "#111" },
  info: { fontSize: 12, color: "#666", marginTop: 4, fontWeight: "700" },
  infoMuted: { marginTop: 10, color: "#999", fontWeight: "800" },

  detailBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#F4F6F8",
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  detailLine: { fontSize: 12, color: "#333", fontWeight: "800", marginTop: 4 },
  bold: { fontWeight: "900", color: "#111" },

  rightCol: { width: 120, alignItems: "flex-end" },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    backgroundColor: "#F4F6F8",
  },
  statusText: { fontWeight: "900", fontSize: 11 },

  detailsBtn: {
    marginTop: 10,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "#F4F6F8",
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  detailsText: { fontWeight: "900", color: "#111", fontSize: 12 },

  noData: { textAlign: "center", marginTop: 30, color: "#777", fontWeight: "800" },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  modalContent: { width: "90%", maxHeight: "80%", backgroundColor: "#fff", borderRadius: 14, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: "900", marginBottom: 10, color: "#111" },
  modalText: { fontSize: 13, marginVertical: 2, color: "#333", fontWeight: "700" },
  closeBtn: { marginTop: 12, backgroundColor: "#111", paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  closeBtnText: { color: "#fff", fontWeight: "900", fontSize: 14 },
});
