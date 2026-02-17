// import React, { useEffect, useState } from "react";
// import {
//   View, Text, ScrollView, StyleSheet, ActivityIndicator, Alert, TouchableOpacity
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";
// import BASE_URL from "../../components/Config";
// import CompanyHeader from "../../components/CompanyHeader";

// const IndividualAttendance = ({ route, navigation }) => {
//   const { appId } = route.params;
//   const [attendanceData, setAttendanceData] = useState([]);
//   const [studentInfo, setStudentInfo] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [companyLogo, setCompanyLogo] = useState(null);

//   useEffect(() => {
//     fetchCompanyLogo();
//     fetchAttendance();
//   }, []);

//   const fetchCompanyLogo = async () => {
//     try {
//       const companyId = await AsyncStorage.getItem("companyId");
//       if (!companyId) return;
//       const { data } = await axios.get(`${BASE_URL}/api/company/${companyId}`);
//       if (data?.c_logo)
//         setCompanyLogo(`${BASE_URL}${data.c_logo.replace(/\\/g, "/")}`);
//     } catch (err) { console.log(err.message); }
//   };

//   const fetchAttendance = async () => {
//     try {
//       const { data } = await axios.get(`${BASE_URL}/api/attendance/student/${appId}`);
//       if (data?.success) {
//         setAttendanceData(data.data || []);
//         setStudentInfo({
//           name: data.student_name,
//           regNo: data.reg_no,
//           internshipTitle: data.internship_title,
//           joiningDate: data.joining_date,
//           durationWeeks: data.estimated_duration_weeks,
//           percentage: data.percentage,
//           completionStatus: data.completion_status,
//           remarks: data.company_remarks || "",
//           actualEndDate: data.actual_end_date,
//           email: data.email || "-",
//         });
//       } else Alert.alert("Info", "No attendance found for this student");
//     } catch (err) {
//       console.log(err);
//       Alert.alert("Error", "Failed to fetch attendance. Check your network.");
//     } finally { setLoading(false); }
//   };

//   // Button enabled logic
//   const canMarkFeedback = () => {
//     if (!studentInfo) return false;
//     return studentInfo.completionStatus === "ongoing";
//   };

//   return (
//     <View style={styles.container}>
//       <CompanyHeader navigation={navigation} logo={companyLogo} title="Student Attendance" showBack />
//       {studentInfo && (
//         <View style={styles.studentCard}>
//           <Text style={styles.studentName}>{studentInfo.name}</Text>
//           <Text style={styles.infoText}>ARID: {studentInfo.regNo}</Text>
//           <Text style={styles.infoText}>Email: {studentInfo.email}</Text>
//           <Text style={styles.infoText}>Internship: {studentInfo.internshipTitle}</Text>
//           <Text style={styles.infoText}>Joining Date: {studentInfo.joiningDate?.split("T")[0]}</Text>
//           <Text style={styles.infoText}>Duration (Weeks): {studentInfo.durationWeeks || "-"}</Text>
//           <Text style={styles.percentage}>Attendance: {studentInfo.percentage || 0}%</Text>
//           <Text style={{ marginTop: 4, fontWeight: "600" }}>
//             Completion Status: {studentInfo.completionStatus?.charAt(0).toUpperCase() + studentInfo.completionStatus?.slice(1) || "-"}
//           </Text>
//           {studentInfo.remarks.length > 0 && (
//             <Text style={{ marginTop: 4, fontStyle: "italic" }}>Remarks:
//              {/* {studentInfo.remarks} */}
//              </Text>
//           )}
//         </View>
//       )}

//       {loading ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#4AE9C8" />
//           <Text style={{ marginTop: 8 }}>Loading attendance...</Text>
//         </View>
//       ) : attendanceData.length === 0 ? (
//         <View style={styles.center}>
//           <Text style={{ color: "#666", marginTop: 20 }}>No attendance records available.</Text>
//         </View>
//       ) : (
//         <ScrollView style={styles.scrollView}>
//           <View style={styles.tableHeader}>
//             <Text style={[styles.headerCell, { flex: 2 }]}>Date</Text>
//             <Text style={[styles.headerCell, { flex: 2 }]}>Status</Text>
//           </View>
//           {attendanceData.map((item, index) => {
//             const dateObj = new Date(item.attendance_date);
//             const dayName = dateObj.toLocaleDateString("en-US", { weekday: "long" });
//             const statusColor =
//               item.attendance_status === "present" ? "green" :
//               item.attendance_status === "absent" ? "red" : "#FFA500";
//             return (
//               <View key={index} style={[styles.tableRow, index % 2 === 0 ? { backgroundColor: "#f9f9f9" } : {}]}>
//                 <Text style={[styles.tableCell, { flex: 2 }]}>{item.attendance_date.split("T")[0]} ({dayName})</Text>
//                 <Text style={[styles.tableCell, { flex: 2, color: statusColor }]}>
//                   {item.attendance_status.charAt(0).toUpperCase() + item.attendance_status.slice(1)}
//                 </Text>
//               </View>
//             );
//           })}

//           {/* <TouchableOpacity
//             style={[styles.feedbackBtn, !canMarkFeedback() ? { backgroundColor: "#ccc" } : {}]}
//             onPress={() => {
//               if (!canMarkFeedback()) { Alert.alert("Info", "Feedback cannot be modified."); return; }
//               navigation.navigate("InterneesFeedback", { appId });
//             }}
//             disabled={!canMarkFeedback()}
//           >
//             <Text style={styles.feedbackText}>
//               {studentInfo?.completionStatus === "ongoing" ? "Mark Completion / Add Remarks" : "Feedback Submitted"}
//             </Text>
//           </TouchableOpacity> */}

          //   <TouchableOpacity
          //   style={[styles.feedbackBtn, !canMarkFeedback ? styles.btnDisabled : null]}
          //   onPress={() => {
          //     // if (!canMarkFeedback) {
          //     //   Alert.alert("Not Allowed", durationCompleted ? "Feedback cannot be modified." : "Duration not completed yet.");
          //     //   return;
          //     // }
          //     navigation.navigate("InterneesFeedback", { appId });
          //   }}
          //   disabled={!canMarkFeedback}
          // ><Text> Feedback </Text>
          //   {/* <Text style={styles.feedbackText}>
          //     {canMarkFeedback ? "Mark Completion / Add Feedback" : "Completion Locked / Not Eligible Yet"}
          //   </Text> */}
          // </TouchableOpacity>
//         </ScrollView>
//       )}
//     </View>
//   );
// };

// export default IndividualAttendance;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   center: { justifyContent: "center", alignItems: "center", marginTop: 20 },
//   studentCard: { padding: 12, margin: 10, borderRadius: 10, backgroundColor: "#f9f9f9", borderWidth: 1, borderColor: "#ccc" },
//   studentName: { fontSize: 16, fontWeight: "bold", color: "#222", marginBottom: 4 },
//   infoText: { fontSize: 13, color: "#555", marginBottom: 3 },
//   percentage: { fontSize: 14, fontWeight: "bold", color: "#4AE9C8", marginTop: 4 },
//   scrollView: { marginTop: 20, marginHorizontal: 10 },
//   tableHeader: { flexDirection: "row", borderBottomWidth: 2, borderBottomColor: "#ccc", paddingBottom: 6, marginBottom: 6 },
//   headerCell: { fontWeight: "bold", fontSize: 14, textAlign: "center", color: "#222" },
//   tableRow: { flexDirection: "row", paddingVertical: 8, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: "#e0e0e0" },
//   tableCell: { fontSize: 13, textAlign: "center" },
//   feedbackBtn: { marginHorizontal: 10, marginTop: 10, padding: 12, backgroundColor: "#4AE9C8", borderRadius: 10, alignItems: "center" },
//   feedbackText: { color: "#fff", fontSize: 15, fontWeight: "bold" },
// });


import React, { useEffect, useMemo, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, Alert, TouchableOpacity
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import BASE_URL from "../../components/Config";
import CompanyHeader from "../../components/CompanyHeader";

const IndividualAttendance = ({ route, navigation }) => {
  const { appId } = route.params;

  const [attendanceData, setAttendanceData] = useState([]);
  const [studentInfo, setStudentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [companyLogo, setCompanyLogo] = useState(null);

  useEffect(() => {
    fetchCompanyLogo();
    fetchAttendance();
  }, []);

  const fetchCompanyLogo = async () => {
    try {
      const companyId = await AsyncStorage.getItem("companyId");
      if (!companyId) return;
      const { data } = await axios.get(`${BASE_URL}/api/company/${companyId}`);
      if (data?.c_logo) setCompanyLogo(`${BASE_URL}${data.c_logo.replace(/\\/g, "/")}`);
    } catch (err) {
      console.log(err.message);
    }
  };

  const fetchAttendance = async () => {
    try {
      const { data } = await axios.get(`${BASE_URL}/api/attendance/student/${appId}`);

      if (data?.success) {
        setAttendanceData(data.data || []);
        setStudentInfo({
          name: data.student_name,
          regNo: data.reg_no,
          internshipTitle: data.internship_title,
          joiningDate: data.joining_date,
          durationWeeks: data.estimated_duration_weeks,
          completionStatus: data.completion_status,     // ongoing / completed / not_completed
          companyRemarks: data.company_remarks || "",
          actualEndDate: data.actual_end_date,
          email: data.email || "-",
          expectedEndDate: data.expected_end_date,      // if your API returns, great
        });
      } else {
        Alert.alert("Info", "No attendance found for this student");
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Failed to fetch attendance. Check your network.");
    } finally {
      setLoading(false);
    }
  };

  const isLocked = useMemo(() => {
    const s = (studentInfo?.completionStatus || "").toLowerCase();
    return s === "completed" || s === "not_completed";
  }, [studentInfo]);

  const computedExpectedEndDate = useMemo(() => {
    if (!studentInfo?.joiningDate || !studentInfo?.durationWeeks) return null;
    const joining = new Date(studentInfo.joiningDate);
    const weeks = Number(studentInfo.durationWeeks) || 0;
    if (!weeks) return null;
    const expected = new Date(joining);
    expected.setDate(expected.getDate() + (weeks * 7));
    return expected;
  }, [studentInfo]);

  const expectedEndDate = useMemo(() => {
    // Prefer backend expected_end_date if provided; else compute
    if (studentInfo?.expectedEndDate) return new Date(studentInfo.expectedEndDate);
    return computedExpectedEndDate;
  }, [studentInfo, computedExpectedEndDate]);

  const durationCompleted = useMemo(() => {
    if (!expectedEndDate) return false;
    const today = new Date();
    // compare by date only
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const e = new Date(expectedEndDate.getFullYear(), expectedEndDate.getMonth(), expectedEndDate.getDate());
    return t >= e;
  }, [expectedEndDate]);

  const canMarkFeedback = useMemo(() => {
    if (!studentInfo) return false;
    // only allow when duration is complete AND not locked
    return durationCompleted && !isLocked;
  }, [studentInfo, durationCompleted, isLocked]);

  const statusLabel = (s) => {
    if (!s) return "-";
    const v = s.toLowerCase();
    if (v === "not_completed") return "Not Completed";
    return v.charAt(0).toUpperCase() + v.slice(1);
  };

  const formatDate = (d) => {
    if (!d) return "-";
    try { return new Date(d).toISOString().split("T")[0]; } catch { return "-"; }
  };

  return (
    <View style={styles.container}>
      <CompanyHeader navigation={navigation} logo={companyLogo} title="Student Attendance" showBack />

      {studentInfo && (
        <View style={styles.studentCard}>
          <Text style={styles.studentName}>{studentInfo.name}</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ARID</Text>
            <Text style={styles.infoValue}>{studentInfo.regNo}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{studentInfo.email}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Internship</Text>
            <Text style={styles.infoValue}>{studentInfo.internshipTitle}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Joining Date</Text>
            <Text style={styles.infoValue}>{formatDate(studentInfo.joiningDate)}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Duration</Text>
            <Text style={styles.infoValue}>{studentInfo.durationWeeks || "-"} weeks</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Expected End</Text>
            <Text style={[styles.infoValue, durationCompleted ? styles.okText : styles.warnText]}>
              {expectedEndDate ? expectedEndDate.toDateString() : "-"}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Completion Status</Text>
            <Text style={[styles.infoValue, isLocked ? styles.lockText : styles.pendingText]}>
              {statusLabel(studentInfo.completionStatus)}
            </Text>
          </View>

          {!durationCompleted && (
            <Text style={styles.note}>
              Completion can be marked only after the internship duration is completed.
            </Text>
          )}

          {isLocked && (
            <Text style={styles.noteMuted}>
              Feedback is already submitted. Status is locked.
            </Text>
          )}
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1BA889" />
          <Text style={{ marginTop: 8 }}>Loading attendance...</Text>
        </View>
      ) : attendanceData.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ color: "#666", marginTop: 20 }}>No attendance records available.</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView}>
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, { flex: 2 }]}>Date</Text>
            <Text style={[styles.headerCell, { flex: 2 }]}>Status</Text>
          </View>

          {attendanceData.map((item, index) => {
            const dateObj = new Date(item.attendance_date);
            const dayName = dateObj.toLocaleDateString("en-US", { weekday: "long" });

            const status = (item.attendance_status || "").toLowerCase();
            const statusColor =
              status === "present" ? "green" :
              status === "absent" ? "red" : "#FFA500";

            return (
              <View key={index} style={[styles.tableRow, index % 2 === 0 ? { backgroundColor: "#fafafa" } : {}]}>
                <Text style={[styles.tableCell, { flex: 2 }]}>
                  {item.attendance_date.split("T")[0]} ({dayName})
                </Text>
                <Text style={[styles.tableCell, { flex: 2, color: statusColor }]}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </View>
            );
          })}
          

          <TouchableOpacity
            style={[styles.feedbackBtn, !canMarkFeedback ? styles.btnDisabled : null]}
            onPress={() => {
              if (!canMarkFeedback) {
                Alert.alert("Not Allowed", durationCompleted ? "Feedback cannot be modified." : "Duration not completed yet.");
                return;
              }
              navigation.navigate("InterneesFeedback", { appId });
            }}
            disabled={!canMarkFeedback}
          >
            <Text style={styles.feedbackText}>
              {canMarkFeedback ? "Mark Completion / Add Feedback" : "Completion Locked / Not Eligible Yet"}
            </Text>
          </TouchableOpacity>

          <View style={{ height: 20 }} />
        </ScrollView>
      )}
    </View>
  );
};

export default IndividualAttendance;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { justifyContent: "center", alignItems: "center", marginTop: 20 },

  studentCard: {
    padding: 14,
    margin: 10,
    borderRadius: 14,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  studentName: { fontSize: 17, fontWeight: "800", color: "#111", marginBottom: 10 },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
  },
  infoLabel: { fontSize: 13, color: "#666", fontWeight: "600" },
  infoValue: { fontSize: 13, color: "#222", fontWeight: "600", maxWidth: "68%", textAlign: "right" },

  okText: { color: "#1BA889" },
  warnText: { color: "#C0392B" },
  lockText: { color: "#444" },
  pendingText: { color: "#1BA889" },

  note: { marginTop: 10, color: "#C0392B", fontSize: 12, fontWeight: "600" },
  noteMuted: { marginTop: 6, color: "#777", fontSize: 12 },

  scrollView: { marginTop: 10, marginHorizontal: 10 },

  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 2,
    borderBottomColor: "#e6e6e6",
    paddingBottom: 8,
    marginBottom: 6,
  },
  headerCell: { fontWeight: "800", fontSize: 13, textAlign: "center", color: "#111" },

  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    borderRadius: 8,
  },
  tableCell: { fontSize: 13, textAlign: "center", color: "#222" },

  feedbackBtn: {
    marginTop: 14,
    padding: 14,
    backgroundColor: "#1BA889",
    borderRadius: 12,
    alignItems: "center",
  },
  btnDisabled: { backgroundColor: "#cfcfcf" },
  feedbackText: { color: "#fff", fontSize: 14, fontWeight: "800" },
});
