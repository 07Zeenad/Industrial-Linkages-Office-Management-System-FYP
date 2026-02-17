// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   FlatList,
//   Image,
//   TouchableOpacity,
//   StyleSheet,
//   ActivityIndicator,
//   Alert,
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import BASE_URL from "../../components/Config";
// import CompanyHeader from "../../components/CompanyHeader";
// import CompanyNavbar from "../../components/CompanyNavbar";
// import internshipImage from "../../assets/images/attendence.png";

// const HiredStudents = ({ navigation }) => {
//   const [jobs, setJobs] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [companyLogo, setCompanyLogo] = useState(null);

//   useEffect(() => {
//     fetchCompanyLogo();
//     fetchHiredStudents();
//   }, []);

//   // ================= Company Logo =================
//   const fetchCompanyLogo = async () => {
//     try {
//       const companyId = await AsyncStorage.getItem("companyId");
//       if (!companyId) return;

//       const res = await fetch(`${BASE_URL}/api/company/${companyId}`);
//       const data = await res.json();

//       if (res.ok && data?.c_logo) {
//         setCompanyLogo(
//           `${BASE_URL}${data.c_logo.replace(/\\/g, "/")}`
//         );
//       }
//     } catch (err) {
//       console.log("Logo error:", err);
//     }
//   };

//   // ================= Fetch Students =================
//   const fetchHiredStudents = async () => {
//     setLoading(true);
//     try {
//       const companyId = await AsyncStorage.getItem("companyId");
//       const res = await fetch(
//         `${BASE_URL}/api/company/hiredstudents/${companyId}`
//       );
//       const result = await res.json();

//       if (res.ok && result.success) {
//         setJobs(result.data || []);
//       } else {
//         Alert.alert("Info", result.message || "No data found");
//       }
//     } catch {
//       Alert.alert("Error", "Failed to fetch students");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ================= Mark Joined =================
//   const markAsJoined = async (appId) => {
//     try {
//       const res = await fetch(`${BASE_URL}/api/company/markjoined`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ AppId: appId }),
//       });

//       const data = await res.json();
//       if (res.ok && data.success) {
//         Alert.alert("Success", "Student marked as joined");
//         fetchHiredStudents();
//       } else {
//         Alert.alert("Error", data.message);
//       }
//     } catch {
//       Alert.alert("Error", "Network error");
//     }
//   };

//   // ================= Render Student =================
//   const renderStudent = (student) => {
//     const imgUri = student.s_profilepic
//       ? `${BASE_URL}${student.s_profilepic.replace(/\\/g, "/")}`
//       : `${BASE_URL}/Uploads/default-profile.png`;

//     // ===== NORMALIZED VALUES =====
//     const completionStatus =
//       (student.completion_status || "").trim().toLowerCase();

//     const certificateIssued =
//       student.certificate_issued === 1 ||
//       student.certificate_issued === true ||
//       student.certificate_issued === "1" ||
//       student.certificate_issued === "true";

//     const showCertificateBtn =
//       completionStatus === "completed" && !certificateIssued;

//     return (
//       <View style={styles.card}>
//         <View style={styles.leftCol}>
//           <Text style={styles.name}>{student.FullName}</Text>
//           <Text style={styles.info}>ARID No: {student.Reg_No}</Text>
//           <Text style={styles.info}>Email: {student.s_email}</Text>
//           <Text style={styles.info}>Status: {student.status}</Text>
//           <Text style={styles.info}>
//             Joining: {student.joining_status}
//           </Text>
//           <Text style={styles.info}>
//             Completion: {student.completion_status}
//           </Text>
//           <Text style={styles.info}>
//             Internship: {student.jobintern_title}
//           </Text>
//         </View>

//         <View style={styles.rightCol}>
//           <Image source={{ uri: imgUri }} style={styles.avatar} />

//           {student.status === "selected" &&
//             student.joining_status !== "joined" && (
//               <TouchableOpacity
//                 style={styles.joinBtn}
//                 onPress={() => markAsJoined(student.app_id)}
//               >
//                 <Text style={styles.joinBtnText}>Mark Joined</Text>
//               </TouchableOpacity>
//             )}

//           {student.joining_status === "joined" && (
//             <TouchableOpacity
//               style={styles.attendanceBtn}
//               onPress={() =>
//                 navigation.navigate("IndividualAttendance", {
//                   appId: student.app_id,
//                   jobId: student.jobintern_id,
//                 })
//               }
//             >
//               <Text style={styles.attendanceBtnText}>
//                 Attendance
//               </Text>
//             </TouchableOpacity>
//           )}

//           {showCertificateBtn && (
//             <TouchableOpacity
//               style={styles.certificateBtn}
//               onPress={() =>
//                 navigation.navigate("CertificatePreview", {
//                   appId: student.app_id,
//                 })
//               }
//             >
//               <Text style={styles.certificateBtnText}>
//                 Issue Certificate
//               </Text>
//             </TouchableOpacity>
//           )}
//           {(completionStatus === "ongoing" || completionStatus === "completed") && (
//   <TouchableOpacity
//     style={styles.feedbackBtn}
//     onPress={() =>
//       navigation.navigate("FeedbackScreen", {
//         appId: student.app_id,
//         jobId: student.jobintern_id,
//         studentRegNo: student.Reg_No,
//         studentName: student.FullName,
//       })
//     }
//   >
//     <Text style={styles.feedbackBtnText}>Give Feedback</Text>
//   </TouchableOpacity>
// )}

//         </View>
        
//       </View>
//     );
//   };

//   const renderJob = ({ item }) => (
//     <FlatList
//       data={item.Students}
//       keyExtractor={(stu) => stu.app_id.toString()}
//       renderItem={({ item }) => renderStudent(item)}
//       scrollEnabled={false}
//     />
//   );

//   return (
//     <View style={styles.container}>
//       <CompanyHeader
//         navigation={navigation}
//         logo={companyLogo}
//         title="Manage Interns"
//         showBack
//       />

//       {/* ===== Manage Attendance (RESTORED) ===== */}
//       <View style={styles.topImageContainer}>
//         <Image
//           source={internshipImage}
//           style={styles.topImage}
//           resizeMode="contain"
//         />
//         <TouchableOpacity
//           style={styles.topButton}
//           onPress={() =>
//             navigation.navigate("AttendanceScreen", { jobId: null })
//           }
//         >
//           <Text style={styles.sectionTitle}>
//             Manage Attendance
//           </Text>
//         </TouchableOpacity>
//       </View>

//       {loading ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#4AE9C8" />
//         </View>
//       ) : (
//         <FlatList
//           data={jobs}
//           keyExtractor={(item, index) => index.toString()}
//           renderItem={renderJob}
//           contentContainerStyle={{ paddingBottom: 100 }}
//         />
//       )}

//       <CompanyNavbar navigation={navigation} />
//     </View>
//   );
// };

// export default HiredStudents;

// // ================= Styles =================
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 12 },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },

//   topImageContainer: { alignItems: "center", marginVertical: 10 },
//   topImage: { width: "60%", height: 100 },

//   topButton: {
//     backgroundColor: "#28a745",
//     paddingVertical: 8,
//     paddingHorizontal: 16,
//     borderRadius: 8,
//     marginTop: 8,
//   },

//   sectionTitle: { color: "#fff", fontWeight: "600" },

//   card: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     padding: 12,
//     marginVertical: 6,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#ccc",
//   },

//   leftCol: { flex: 1 },
//   rightCol: { alignItems: "center" },

//   name: { fontSize: 16, fontWeight: "700" },
//   info: { fontSize: 13, color: "#555", marginTop: 2 },

//   avatar: {
//     width: 80,
//     height: 80,
//     borderRadius: 12,
//     marginBottom: 6,
//     borderWidth: 1,
//     borderColor: "#4AE9C8",
//   },

//   joinBtn: {
//     backgroundColor: "#FF6B6B",
//     padding: 6,
//     borderRadius: 6,
//     marginTop: 4,
//   },

//   joinBtnText: { color: "#fff", fontWeight: "600" },

//   attendanceBtn: {
//     backgroundColor: "#4AE9C8",
//     padding: 6,
//     borderRadius: 6,
//     marginTop: 4,
//   },

//   attendanceBtnText: { color: "#fff", fontWeight: "600" },

//   certificateBtn: {
//     backgroundColor: "#6f42c1",
//     padding: 6,
//     borderRadius: 6,
//     marginTop: 6,
//   },

//   certificateBtnText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 13,
//   },
//   feedbackBtn: {
//   backgroundColor: "#FFA500",
//   padding: 6,
//   borderRadius: 6,
//   marginTop: 6,
// },
// feedbackBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },

// });











/////////////////////////////////////////



import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "../../components/Config";
import CompanyHeader from "../../components/CompanyHeader";
import CompanyNavbar from "../../components/CompanyNavbar";
import internshipImage from "../../assets/images/attendence.png";

const HiredStudents = ({ navigation }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companyLogo, setCompanyLogo] = useState(null);

  useEffect(() => {
    fetchCompanyLogo();
    fetchHiredStudents();
  }, []);

  // ================= Company Logo =================
  const fetchCompanyLogo = async () => {
    try {
      const companyId = await AsyncStorage.getItem("companyId");
      if (!companyId) return;

      const res = await fetch(`${BASE_URL}/api/company/${companyId}`);
      const data = await res.json();

      if (res.ok && data?.c_logo) {
        setCompanyLogo(
          `${BASE_URL}${data.c_logo.replace(/\\/g, "/")}`
        );
      }
    } catch (err) {
      console.log("Logo error:", err);
    }
  };

  // ================= Fetch Students =================
  const fetchHiredStudents = async () => {
    setLoading(true);
    try {
      const companyId = await AsyncStorage.getItem("companyId");
      const res = await fetch(
        `${BASE_URL}/api/company/hiredstudents/${companyId}`
      );
      const result = await res.json();

      if (res.ok && result.success) {
        setJobs(result.data || []);
      } else {
        Alert.alert("Info", result.message || "No data found");
      }
    } catch {
      Alert.alert("Error", "Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  // ================= Mark Joined =================
  const markAsJoined = async (appId) => {
    try {
      const res = await fetch(`${BASE_URL}/api/company/markjoined`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ AppId: appId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        Alert.alert("Success", "Student marked as joined");
        fetchHiredStudents();
      } else {
        Alert.alert("Error", data.message);
      }
    } catch {
      Alert.alert("Error", "Network error");
    }
  };

  // ================= Render Student =================
  const renderStudent = (student) => {
    const imgUri = student.s_profilepic
      ? `${BASE_URL}${student.s_profilepic.replace(/\\/g, "/")}`
      : `${BASE_URL}/Uploads/default-profile.png`;

    // ===== NORMALIZED VALUES =====
    const completionStatus =
      (student.completion_status || "").trim().toLowerCase();

    const certificateIssued =
      student.certificate_issued === 1 ||
      student.certificate_issued === true ||
      student.certificate_issued === "1" ||
      student.certificate_issued === "true";

    const showCertificateBtn =
      completionStatus === "completed" && !certificateIssued;

    return (
      <View style={styles.card}>
        <View style={styles.leftCol}>
          <Text style={styles.name}>{student.FullName}</Text>
          <Text style={styles.info}>ARID No: {student.Reg_No}</Text>
          <Text style={styles.info}>Email: {student.s_email}</Text>
          <Text style={styles.info}>Status: {student.status}</Text>
          <Text style={styles.info}>
            Joining: {student.joining_status}
          </Text>
          <Text style={styles.info}>
            Completion: {student.completion_status}
          </Text>
          <Text style={styles.info}>
            Internship: {student.jobintern_title}
          </Text>
        </View>

        <View style={styles.rightCol}>
          <Image source={{ uri: imgUri }} style={styles.avatar} />

          {student.status === "selected" &&
            student.joining_status !== "joined" && (
              <TouchableOpacity
                style={styles.joinBtn}
                onPress={() => markAsJoined(student.app_id)}
              >
                <Text style={styles.joinBtnText}>Mark Joined</Text>
              </TouchableOpacity>
            )}

          {student.joining_status === "joined" && (
            <TouchableOpacity
              style={styles.attendanceBtn}
              onPress={() =>
                navigation.navigate("IndividualAttendance", {
                  appId: student.app_id,
                  jobId: student.jobintern_id,
                })
              }
            >
              <Text style={styles.attendanceBtnText}>
                Attendance
              </Text>
            </TouchableOpacity>
          )}

          {showCertificateBtn && (
            <TouchableOpacity
              style={styles.certificateBtn}
              onPress={() =>
                navigation.navigate("CertificatePreview", {
                  appId: student.app_id,
                })
              }
            >
              <Text style={styles.certificateBtnText}>
                Issue Certificate
              </Text>
            </TouchableOpacity>
          )}
          {(completionStatus === "ongoing" || completionStatus === "completed") && (
  <TouchableOpacity
    style={styles.feedbackBtn}
    onPress={() =>
      navigation.navigate("FeedbackScreen", {
        appId: student.app_id,
        jobId: student.jobintern_id,
        studentRegNo: student.Reg_No,
        studentName: student.FullName,
      })
    }
  >
    <Text style={styles.feedbackBtnText}>Give Feedback</Text>
  </TouchableOpacity>
)}

        </View>
        
      </View>
    );
  };

  const renderJob = ({ item }) => (
    <FlatList
      data={item.Students}
      keyExtractor={(stu) => stu.app_id.toString()}
      renderItem={({ item }) => renderStudent(item)}
      scrollEnabled={false}
    />
  );

  return (
    <View style={styles.container}>
      <CompanyHeader
        navigation={navigation}
        logo={companyLogo}
        title="Manage Interns"
        showBack
      />

      {/* ===== Manage Attendance (RESTORED) ===== */}
      <View style={styles.topImageContainer}>
        <Image
          source={internshipImage}
          style={styles.topImage}
          resizeMode="contain"
        />
        <TouchableOpacity
          style={styles.topButton}
          onPress={() =>
            navigation.navigate("AttendanceScreen", { jobId: null })
          }
        >
          <Text style={styles.sectionTitle}>
            Manage Attendance
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4AE9C8" />
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderJob}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      <CompanyNavbar navigation={navigation} />
    </View>
  );
};

export default HiredStudents;

// ================= Styles =================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 12 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  topImageContainer: { alignItems: "center", marginVertical: 10 },
  topImage: { width: "60%", height: 100 },

  topButton: {
    backgroundColor: "#28a745",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 8,
  },

  sectionTitle: { color: "#fff", fontWeight: "600" },

  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ccc",
  },

  leftCol: { flex: 1 },
  rightCol: { alignItems: "center" },

  name: { fontSize: 16, fontWeight: "700" },
  info: { fontSize: 13, color: "#555", marginTop: 2 },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#4AE9C8",
  },

  joinBtn: {
    backgroundColor: "#FF6B6B",
    padding: 6,
    borderRadius: 6,
    marginTop: 4,
  },

  joinBtnText: { color: "#fff", fontWeight: "600" },

  attendanceBtn: {
    backgroundColor: "#4AE9C8",
    padding: 6,
    borderRadius: 6,
    marginTop: 4,
  },

  attendanceBtnText: { color: "#fff", fontWeight: "600" },

  certificateBtn: {
    backgroundColor: "#6f42c1",
    padding: 6,
    borderRadius: 6,
    marginTop: 6,
  },

  certificateBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
  feedbackBtn: {
  backgroundColor: "#FFA500",
  padding: 6,
  borderRadius: 6,
  marginTop: 6,
},
feedbackBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },

});


