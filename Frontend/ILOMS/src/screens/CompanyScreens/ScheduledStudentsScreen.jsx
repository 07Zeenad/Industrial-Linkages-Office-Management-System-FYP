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
// } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import BASE_URL from "../../components/Config";

// const ScheduledStudentsScreen = ({ route, navigation }) => {
//   const { internshipId } = route.params;
//   const [companyId, setCompanyId] = useState(null);
//   const [companyLogo, setCompanyLogo] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [students, setStudents] = useState([]);

//   // Load company details and scheduled students
//   useEffect(() => {
//     const loadCompany = async () => {
//       const id = await AsyncStorage.getItem("companyId");
//       if (!id) {
//         Alert.alert("Error", "Company ID not found. Please log in again.");
//         navigation.replace("Login");
//         return;
//       }
//       setCompanyId(id);
//       fetchCompanyLogo(id);
//       fetchScheduledStudents(id);
//     };
//     loadCompany();
//   }, []);

//   // Fetch company logo
//   const fetchCompanyLogo = async (id) => {
//     try {
//       const response = await fetch(`${BASE_URL}/api/company/${id}`);
//       if (!response.ok) throw new Error("Failed to fetch company data");
//       const data = await response.json();
//       setCompanyLogo(data.c_logo || data.CompanyLogo || null);
//     } catch (err) {
//       console.log("Company logo fetch error:", err);
//     }
//   };

//   // Fetch scheduled students for internship
//   const fetchScheduledStudents = async (id) => {
//     try {
//       setLoading(true);
//       const response = await fetch(
//         `${BASE_URL}/api/company/interviews/scheduled/${id}`
//       );
//       if (!response.ok) throw new Error("Failed to fetch data");
//       const data = await response.json();

//       const filtered = data.filter((item) => item.ref_id === internshipId);
//       setStudents(filtered);
//     } catch (err) {
//       console.error(err);
//       Alert.alert("Error", "Unable to load scheduled students.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Remove scheduled student
//   const removeStudent = (interviewId, studentName) => {
//     Alert.alert(
//       "Confirm Remove",
//       `Are you sure you want to remove ${studentName}?`,
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Remove",
//           style: "destructive",
//           onPress: async () => {
//             try {
//               const res = await fetch(
//                 `${BASE_URL}/api/company/interview/delete/${interviewId}`,
//                 { method: "DELETE" }
//               );
//               if (!res.ok) throw new Error("Failed to remove student");
//               const data = await res.json();

//               Alert.alert("Removed", data || "Student removed successfully");

//               // Remove from local state
//               setStudents((prev) =>
//                 prev.filter((s) => s.interview_id !== interviewId)
//               );
//             } catch (err) {
//               console.error(err);
//               Alert.alert("Error", "Failed to remove student from schedule.");
//             }
//           },
//         },
//       ]
//     );
//   };

//   // Render each scheduled student card
//   const renderItem = ({ item }) => (
//     <View style={styles.card}>
//       <View style={styles.rowBetween}>
//         <Text style={styles.name}>{item.StudentName}</Text>
//         <Text style={styles.dateText}>
//           {item.scheduled_date?.split("T")[0]}
//         </Text>
//       </View>

//       <View style={styles.rowBetween}>
//         <Text style={styles.label}>
//           {item.Technologies && item.Technologies.length > 0
//             ? item.Technologies.map((t) => t.tech_name).join(", ")
//             : "—"}
//         </Text>
//         <Text style={styles.info}>Interview Day: {item.day || "Monday"}</Text>
//       </View>

//       <View style={styles.rowBetween}>
//         <Text style={styles.bold}>CGPA: {item.CGPA}</Text>
//         <Text style={styles.bold}>Time: {item.start_time}</Text>
//       </View>

//       <View style={styles.rowBetween}>
//         <Text style={styles.info}>
//           Address: {item.Domicile || "Not Mentioned"}
//         </Text>
//         <Text style={styles.info}>Venue: {item.venue || "On-site"}</Text>
//       </View>

//       <View style={styles.btnRow}>
//         <TouchableOpacity
//           style={[styles.btn, { backgroundColor: "#4AE9C8" }]}
//           onPress={() =>
//             navigation.navigate("FeedbackFormScheduled", {
//               interviewId: item.interview_id,
//               studentName: item.StudentName,
//             })
//           }
//         >
//           <Text style={styles.btnText}>Feedback</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={[styles.btn, { backgroundColor: "red" }]}
//           onPress={() => removeStudent(item.interview_id, item.StudentName)}
//         >
//           <Text style={styles.btnText}>Remove</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#333" />
//         </TouchableOpacity>

//         <Text style={styles.title}>Scheduled Students</Text>

//         {companyLogo ? (
//           <Image
//             source={{ uri: `${BASE_URL}/${companyLogo}` }}
//             style={styles.companyLogo}
//           />
//         ) : (
//           <View style={styles.logoPlaceholder}>
//             <Icon name="business" size={22} color="#555" />
//           </View>
//         )}
//       </View>

//       {loading ? (
//         <ActivityIndicator
//           size="large"
//           color="#007bff"
//           style={{ marginTop: 40 }}
//         />
//       ) : students.length === 0 ? (
//         <Text style={styles.noData}>
//           No students scheduled for this internship
//         </Text>
//       ) : (
//         <FlatList
//           data={students}
//           keyExtractor={(item) => item.interview_id.toString()}
//           renderItem={renderItem}
//           contentContainerStyle={{ padding: 10 }}
//         />
//       )}
//     </View>
//   );
// };

// export default ScheduledStudentsScreen;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#ddd",
//   },
//   title: { fontSize: 18, fontWeight: "bold", color: "#333" },
//   companyLogo: {
//     width: 42,
//     height: 42,
//     borderRadius: 21,
//     borderWidth: 1,
//     borderColor: "#ccc",
//   },
//   logoPlaceholder: {
//     width: 42,
//     height: 42,
//     borderRadius: 21,
//     backgroundColor: "#eee",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   card: {
//     backgroundColor: "#f9f9f9",
//     borderRadius: 10,
//     padding: 12,
//     marginVertical: 6,
//     elevation: 2,
//   },
//   rowBetween: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 4,
//   },
//   name: { fontSize: 16, fontWeight: "bold", color: "#333" },
//   dateText: { fontSize: 13, color: "#007bff", fontWeight: "600" },
//   bold: { fontSize: 13, color: "#333", fontWeight: "bold" },
//   info: { fontSize: 13, color: "#555" },
//   label: { fontSize: 13, color: "#666", flex: 1, flexWrap: "wrap" },
//   btnRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 10,
//   },
//   btn: {
//     flex: 1,
//     marginHorizontal: 4,
//     paddingVertical: 6,
//     borderRadius: 8,
//     alignItems: "center",
//   },
//   btnText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
//   noData: {
//     textAlign: "center",
//     color: "#777",
//     marginTop: 30,
//     fontStyle: "italic",
//   },
// });


import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import BASE_URL from "../../components/Config";

const ScheduledStudentsScreen = ({ route, navigation }) => {
  const { internshipId } = route.params;
  const [companyId, setCompanyId] = useState(null);
  const [companyLogo, setCompanyLogo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Load company details and scheduled students
  useEffect(() => {
    const loadCompany = async () => {
      const id = await AsyncStorage.getItem("companyId");
      if (!id) {
        Alert.alert("Error", "Company ID not found. Please log in again.");
        navigation.replace("Login");
        return;
      }
      setCompanyId(id);
      fetchCompanyLogo(id);
      fetchScheduledStudents(id);
    };
    loadCompany();
  }, []);

  // Fetch company logo
  const fetchCompanyLogo = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/api/company/${id}`);
      if (!response.ok) throw new Error("Failed to fetch company data");
      const data = await response.json();
      setCompanyLogo(data.c_logo || data.CompanyLogo || null);
    } catch (err) {
      console.log("Company logo fetch error:", err);
    }
  };

  // Fetch scheduled students for internship
  const fetchScheduledStudents = useCallback(
    async (id) => {
      try {
        setLoading(true);
        const response = await fetch(
          `${BASE_URL}/api/company/interviews/scheduled/${id}`
        );
        if (!response.ok) throw new Error("Failed to fetch data");
        const data = await response.json();

        // Filter by internshipId
        const filtered = data.filter((item) => item.ref_id === internshipId);
        setStudents(filtered);
        setFilteredStudents(filtered); // initial filtered list = all
      } catch (err) {
        console.error(err);
        Alert.alert("Error", "Unable to load scheduled students.");
      } finally {
        setLoading(false);
      }
    },
    [internshipId]
  );

  // Remove scheduled student
  const removeStudent = (interviewId, studentName) => {
    Alert.alert(
      "Confirm Remove",
      `Are you sure you want to remove ${studentName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${BASE_URL}/api/company/interview/delete/${interviewId}`,
                { method: "DELETE" }
              );
              if (!res.ok) throw new Error("Failed to remove student");

              Alert.alert("Removed", "Student removed successfully");

              // Remove from both states
              setStudents((prev) =>
                prev.filter((s) => s.interview_id !== interviewId)
              );
              setFilteredStudents((prev) =>
                prev.filter((s) => s.interview_id !== interviewId)
              );
            } catch (err) {
              console.error(err);
              Alert.alert(
                "Error",
                "Failed to remove student from schedule."
              );
            }
          },
        },
      ]
    );
  };

  // Handle date filter
  const onDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      const filtered = students.filter((s) => {
        const sDate = new Date(s.scheduled_date).toDateString();
        return sDate === date.toDateString();
      });
      setFilteredStudents(filtered);
    }
  };

  const clearFilter = () => {
    setSelectedDate(null);
    setFilteredStudents(students);
  };

  // Render each scheduled student card
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.name}>{item.StudentName}</Text>
        <Text style={styles.dateText}>
          {item.scheduled_date?.split("T")[0]}
        </Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>
          {item.Technologies && item.Technologies.length > 0
            ? item.Technologies.map((t) => t.tech_name).join(", ")
            : "—"}
        </Text>
        <Text style={styles.info}>Interview Day: {item.day || "Monday"}</Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.bold}>CGPA: {item.CGPA}</Text>
        <Text style={styles.bold}>Time: {item.start_time}</Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.info}>
          Address: {item.DOMICILE || "Not Mentioned"}
        </Text>
        <Text style={styles.info}>Venue: {item.venue || "On-site"}</Text>
      </View>

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: "#4AE9C8" }]}
          onPress={() =>
            navigation.navigate("FeedbackFormScheduled", {
              interviewId: item.interview_id,
              studentName: item.StudentName,
            })
          }
        >
          <Text style={styles.btnText}>Feedback</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: "red" }]}
          onPress={() => removeStudent(item.interview_id, item.StudentName)}
        >
          <Text style={styles.btnText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#333" />
        </TouchableOpacity>

        <Text style={styles.title}>Scheduled Students</Text>

        {companyLogo ? (
          <Image
            source={{ uri: `${BASE_URL}/${companyLogo}` }}
            style={styles.companyLogo}
          />
        ) : (
          <View style={styles.logoPlaceholder}>
            <Icon name="business" size={22} color="#555" />
          </View>
        )}
      </View>

      {/* Date Filter */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={styles.dateFilterBtn}
          onPress={() => setShowDatePicker(true)}
        >
          <Icon name="calendar-today" size={20} color="#fff" />
          <Text style={styles.dateFilterText}>
            {selectedDate
              ? selectedDate.toLocaleDateString("en-GB")
              : "Filter by Date"}
          </Text>
        </TouchableOpacity>

        {selectedDate && (
          <TouchableOpacity style={styles.clearFilterBtn} onPress={clearFilter}>
            <Text style={styles.clearFilterText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={onDateChange}
          minimumDate={new Date()}
        />
      )}

      {/* Student List */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#007bff"
          style={{ marginTop: 40 }}
        />
      ) : filteredStudents.length === 0 ? (
        <Text style={styles.noData}>No students scheduled for this internship</Text>
      ) : (
        <FlatList
          data={filteredStudents}
          keyExtractor={(item) => item.interview_id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 10 }}
        />
      )}
    </View>
  );
};

export default ScheduledStudentsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  title: { fontSize: 18, fontWeight: "bold", color: "#333" },
  companyLogo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  logoPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    marginVertical: 8,
  },
  dateFilterBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4AE9C8",
    padding: 8,
    borderRadius: 8,
    marginRight: 10,
  },
  dateFilterText: { color: "#fff", marginLeft: 6 },
  clearFilterBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: "#dc3545",
  },
  clearFilterText: { color: "#fff", fontWeight: "bold" },
  card: {
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 12,
    marginVertical: 6,
    elevation: 2,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  name: { fontSize: 16, fontWeight: "bold", color: "#333" },
  dateText: { fontSize: 13, color: "#007bff", fontWeight: "600" },
  bold: { fontSize: 13, color: "#333", fontWeight: "bold" },
  info: { fontSize: 13, color: "#555" },
  label: { fontSize: 13, color: "#666", flex: 1, flexWrap: "wrap" },
  btnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  btn: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  noData: {
    textAlign: "center",
    color: "#777",
    marginTop: 30,
    fontStyle: "italic",
  },
});


