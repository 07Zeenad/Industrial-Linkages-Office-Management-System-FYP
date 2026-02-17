// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ActivityIndicator,
//   StyleSheet,
//   Alert,
// } from "react-native";
// import axios from "axios";
// import BASE_URL from "../../components/Config";
// import Ionicons from "react-native-vector-icons/Ionicons";

// const InterneesFeedback = ({ route, navigation }) => {
//   const { appId } = route.params;

//   const [status, setStatus] = useState("");
//   const [remarks, setRemarks] = useState("");
//   const [loading, setLoading] = useState(false);

//   const [completionStatus, setCompletionStatus] = useState(null);
//   const [attendancePercent, setAttendancePercent] = useState(0);
//   const [expectedEndDate, setExpectedEndDate] = useState(null);

//   useEffect(() => {
//     loadExisting();
//   }, []);

//   const loadExisting = async () => {
//     try {
//       const { data } = await axios.get(
//         `${BASE_URL}/api/attendance/student/${appId}`
//       );

//       if (data?.success) {
//         setCompletionStatus(data.completion_status);
//         setStatus(data.completion_status || "");
//         setRemarks(data.company_remarks || "");
//         setAttendancePercent(data.percentage || 0);
//         setExpectedEndDate(data.expected_end_date);
//       }
//     } catch (err) {
//       Alert.alert("Error", "Failed to load internship data.");
//     }
//   };

//   const submitFeedback = async () => {
//     if (loading) return;

//     if (!remarks.trim()) {
//       Alert.alert("Validation Error", "Remarks cannot be empty.");
//       return;
//     }

//     if (!status) {
//       Alert.alert("Validation Error", "Please select completion status.");
//       return;
//     }

//     setLoading(true);

//     try {
//       const res = await axios.post(
//         `${BASE_URL}/api/company/internship/completion`,
//         {
//           appId,
//           completionStatus: status,
//           companyRemarks: remarks,
//         }
//       );

//       if (!res.data?.success) {
//         Alert.alert("Not Allowed", res.data.message);
//         setLoading(false);
//         return;
//       }

//       Alert.alert("Success", res.data.message);
//       navigation.goBack();
//     } catch (err) {
//       Alert.alert("Error", "Submission failed.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const statusLocked =
//     completionStatus === "completed" ||
//     completionStatus === "not_completed";

//   const durationCompleted =
//     expectedEndDate && new Date() >= new Date(expectedEndDate);

//   const attendanceOk = attendancePercent >= 70;

//   const canMarkCompleted =
//     !statusLocked && attendanceOk && durationCompleted;

//   const getBtnStyle = (key) => {
//     if (key === "completed" && !canMarkCompleted)
//       return styles.disabledBtn;

//     return status === key ? styles.greenBtn : styles.greyBtn;
//   };

//   const getTextStyle = (key) =>
//     status === key ? styles.greenText : styles.greyText;

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Ionicons name="arrow-back" size={26} />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Internship Feedback</Text>
//         <View style={{ width: 26 }} />
//       </View>

//       {/* Info Box */}
//       <View style={styles.infoBox}>
//         <Text style={styles.infoText}>
//           Attendance: <Text style={styles.bold}>{attendancePercent}%</Text>
//         </Text>
//         <Text style={styles.infoText}>
//           Expected End Date:{" "}
//           <Text style={styles.bold}>
//             {expectedEndDate
//               ? new Date(expectedEndDate).toDateString()
//               : "N/A"}
//           </Text>
//         </Text>
//       </View>

//       {!attendanceOk && (
//         <Text style={styles.warning}>
//           Attendance must be at least 70% to complete internship.
//         </Text>
//       )}

//       {!durationCompleted && (
//         <Text style={styles.warning}>
//           Internship duration is not completed yet.
//         </Text>
//       )}

//       {/* Status */}
//       <Text style={styles.label}>Completion Status</Text>
//       <View style={styles.row}>
//         {["completed", "not_completed"].map((item) => (
//           <TouchableOpacity
//             key={item}
//             style={getBtnStyle(item)}
//             disabled={
//               statusLocked ||
//               (item === "completed" && !canMarkCompleted)
//             }
//             onPress={() => setStatus(item)}
//           >
//             <Text style={getTextStyle(item)}>
//               {item === "completed" ? "Completed" : "Not Completed"}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </View>

//       {statusLocked && (
//         <Text style={styles.lockNote}>
//           Status is locked. Only remarks can be updated.
//         </Text>
//       )}

//       {/* Remarks */}
//       <Text style={styles.label}>Remarks</Text>
//       <TextInput
//         style={styles.input}
//         multiline
//         placeholder="Write company remarks..."
//         value={remarks}
//         onChangeText={setRemarks}
//       />

//       {/* Submit */}
//       <TouchableOpacity
//         style={[
//           styles.submitBtn,
//           loading && { backgroundColor: "#999" },
//         ]}
//         onPress={submitFeedback}
//         disabled={loading}
//       >
//         {loading ? (
//           <ActivityIndicator color="#fff" />
//         ) : (
//           <Text style={styles.submitText}>
//             {completionStatus ? "Update Feedback" : "Submit Feedback"}
//           </Text>
//         )}
//       </TouchableOpacity>
//     </View>
//   );
// };

// export default InterneesFeedback;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#F9F9F9" },

//   header: {
//     padding: 16,
//     backgroundColor: "#fff",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderBottomWidth: 1,
//     borderColor: "#eee",
//   },

//   headerTitle: { fontSize: 18, fontWeight: "700" },

//   infoBox: {
//     backgroundColor: "#fff",
//     margin: 16,
//     padding: 14,
//     borderRadius: 10,
//   },

//   infoText: { fontSize: 14, color: "#444", marginBottom: 4 },
//   bold: { fontWeight: "700" },

//   warning: {
//     color: "#C0392B",
//     textAlign: "center",
//     marginTop: 6,
//     fontSize: 13,
//   },

//   label: {
//     marginTop: 20,
//     marginLeft: 20,
//     fontSize: 15,
//     fontWeight: "600",
//   },

//   row: {
//     flexDirection: "row",
//     justifyContent: "center",
//     gap: 15,
//     marginTop: 12,
//   },

//   greyBtn: {
//     paddingVertical: 12,
//     paddingHorizontal: 28,
//     borderRadius: 10,
//     backgroundColor: "#ccc",
//   },

//   greenBtn: {
//     paddingVertical: 12,
//     paddingHorizontal: 28,
//     borderRadius: 10,
//     backgroundColor: "#1BA889",
//   },

//   disabledBtn: {
//     paddingVertical: 12,
//     paddingHorizontal: 28,
//     borderRadius: 10,
//     backgroundColor: "#eee",
//   },

//   greyText: { color: "#444", fontWeight: "600" },
//   greenText: { color: "#fff", fontWeight: "700" },

//   lockNote: {
//     marginTop: 8,
//     textAlign: "center",
//     color: "#777",
//     fontSize: 12,
//   },

//   input: {
//     backgroundColor: "#fff",
//     margin: 20,
//     height: 130,
//     borderRadius: 12,
//     padding: 14,
//     textAlignVertical: "top",
//   },

//   submitBtn: {
//     backgroundColor: "#1BA889",
//     padding: 15,
//     marginHorizontal: 20,
//     borderRadius: 12,
//     alignItems: "center",
//   },

//   submitText: { color: "#fff", fontSize: 16, fontWeight: "700" },
// });

// import React, { useEffect, useMemo, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ActivityIndicator,
//   StyleSheet,
//   Alert,
// } from "react-native";
// import axios from "axios";
// import BASE_URL from "../../components/Config";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { Picker } from "@react-native-picker/picker";

// const InterneesFeedback = ({ route, navigation }) => {
//   const { appId } = route.params;

//   const [status, setStatus] = useState("");           // completed / not_completed
//   const [grade, setGrade] = useState("");             // A/B...
//   const [remarks, setRemarks] = useState("");         // feedback text
//   const [companyRemarks, setCompanyRemarks] = useState(""); // optional if you still want separate
//   const [loading, setLoading] = useState(false);

//   const [joiningDate, setJoiningDate] = useState(null);
//   const [durationWeeks, setDurationWeeks] = useState(0);
//   const [expectedEndDate, setExpectedEndDate] = useState(null);
//   const [completionStatus, setCompletionStatus] = useState(null);

//   useEffect(() => {
//     loadExisting();
//   }, []);

//   const loadExisting = async () => {
//     try {
//       const { data } = await axios.get(`${BASE_URL}/api/attendance/student/${appId}`);
//       if (data?.success) {
//         setCompletionStatus(data.completion_status);
//         setStatus(data.completion_status && data.completion_status !== "ongoing" ? data.completion_status : "");

//         // If backend returns these, use them
//         setJoiningDate(data.joining_date || null);
//         setDurationWeeks(data.estimated_duration_weeks || 0);
//         setExpectedEndDate(data.expected_end_date || null);

//         // Existing remarks (if you store in company_remarks)
//         setCompanyRemarks(data.company_remarks || "");

//         // If you later return grade/remarks from API, set them here:
//         // setGrade(data.internship_grade || "");
//         // setRemarks(data.internship_remarks || "");
//       }
//     } catch (err) {
//       Alert.alert("Error", "Failed to load internship data.");
//     }
//   };

//   const isLocked = useMemo(() => {
//     const s = (completionStatus || "").toLowerCase();
//     return s === "completed" || s === "not_completed";
//   }, [completionStatus]);

//   const computedExpectedEndDate = useMemo(() => {
//     if (expectedEndDate) return new Date(expectedEndDate);
//     if (!joiningDate || !durationWeeks) return null;

//     const joining = new Date(joiningDate);
//     const weeks = Number(durationWeeks) || 0;
//     if (!weeks) return null;

//     const expected = new Date(joining);
//     expected.setDate(expected.getDate() + (weeks * 7));
//     return expected;
//   }, [expectedEndDate, joiningDate, durationWeeks]);

//   const durationCompleted = useMemo(() => {
//     if (!computedExpectedEndDate) return false;
//     const today = new Date();
//     const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
//     const e = new Date(computedExpectedEndDate.getFullYear(), computedExpectedEndDate.getMonth(), computedExpectedEndDate.getDate());
//     return t >= e;
//   }, [computedExpectedEndDate]);

//   const validate = () => {
//     if (!durationCompleted) {
//       Alert.alert("Not Allowed", "Internship duration is not completed yet.");
//       return false;
//     }
//     if (isLocked) {
//       Alert.alert("Locked", "Feedback is already submitted. Status cannot be changed.");
//       return false;
//     }
//     if (!status) {
//       Alert.alert("Validation", "Please select completion status.");
//       return false;
//     }
//     if (!grade) {
//       Alert.alert("Validation", "Please select a grade.");
//       return false;
//     }
//     if (!remarks.trim()) {
//       Alert.alert("Validation", "Remarks cannot be empty.");
//       return false;
//     }
//     return true;
//   };

//   const submitFeedback = async () => {
//     if (loading) return;
//     if (!validate()) return;

//     setLoading(true);

//     try {
//       const res = await axios.post(`${BASE_URL}/api/company/internship/completion`, {
//         AppId: appId,
//         CompletionStatus: status,
//         InternshipGrade: grade,
//         Remarks: remarks,
//         CompanyRemarks: companyRemarks, // optional
//       });

//       if (!res.data?.success) {
//         Alert.alert("Not Allowed", res.data.message || "Request rejected.");
//         return;
//       }

//       Alert.alert("Success", res.data.message || "Submitted successfully.");
//       navigation.goBack();
//     } catch (err) {
//       Alert.alert("Error", "Submission failed.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatDate = (d) => {
//     if (!d) return "N/A";
//     try { return new Date(d).toDateString(); } catch { return "N/A"; }
//   };

//   const statusBtn = (key, label) => {
//     const selected = status === key;
//     return (
//       <TouchableOpacity
//         style={[styles.statusBtn, selected ? styles.statusBtnActive : styles.statusBtnInactive]}
//         disabled={isLocked || !durationCompleted}
//         onPress={() => setStatus(key)}
//       >
//         <Text style={[styles.statusBtnText, selected ? styles.statusTextActive : styles.statusTextInactive]}>
//           {label}
//         </Text>
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Ionicons name="arrow-back" size={26} />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Internship Completion</Text>
//         <View style={{ width: 26 }} />
//       </View>

//       {/* Info */}
//       <View style={styles.card}>
//         <Text style={styles.cardTitle}>Eligibility</Text>
//         <View style={styles.rowLine}>
//           <Text style={styles.cardLabel}>Expected End Date</Text>
//           <Text style={[styles.cardValue, durationCompleted ? styles.ok : styles.bad]}>
//             {computedExpectedEndDate ? computedExpectedEndDate.toDateString() : "N/A"}
//           </Text>
//         </View>

//         <View style={styles.rowLine}>
//           <Text style={styles.cardLabel}>Duration Completed</Text>
//           <Text style={[styles.cardValue, durationCompleted ? styles.ok : styles.bad]}>
//             {durationCompleted ? "Yes" : "No"}
//           </Text>
//         </View>

//         <View style={styles.rowLine}>
//           <Text style={styles.cardLabel}>Status Locked</Text>
//           <Text style={[styles.cardValue, isLocked ? styles.bad : styles.ok]}>
//             {isLocked ? "Yes" : "No"}
//           </Text>
//         </View>

//         {!durationCompleted && (
//           <Text style={styles.warning}>
//             You can submit completion only after the internship duration is completed.
//           </Text>
//         )}

//         {isLocked && (
//           <Text style={styles.muted}>
//             Feedback already submitted. Status cannot be changed.
//           </Text>
//         )}
//       </View>

//       {/* Status */}
//       <View style={styles.card}>
//         <Text style={styles.cardTitle}>Completion Status</Text>
//         <View style={styles.statusRow}>
//           {statusBtn("completed", "Completed")}
//           {statusBtn("not_completed", "Not Completed")}
//         </View>
//       </View>

//       {/* Grade */}
//       <View style={styles.card}>
//         <Text style={styles.cardTitle}>Internship Grade</Text>
//         <View style={styles.pickerWrap}>
//           <Picker
//             selectedValue={grade}
//             onValueChange={(v) => setGrade(v)}
//             enabled={!isLocked && durationCompleted}
//           >
//             <Picker.Item label="Select grade..." value="" />
//             <Picker.Item label="A+" value="A+" />
//             <Picker.Item label="A" value="A" />
//             <Picker.Item label="B" value="B" />
//             <Picker.Item label="C" value="C" />
//             <Picker.Item label="D" value="D" />
//             <Picker.Item label="F" value="F" />
//           </Picker>
//         </View>
//       </View>

//       {/* Remarks */}
//       <View style={styles.card}>
//         <Text style={styles.cardTitle}>Remarks</Text>
//         <TextInput
//           style={[styles.input, (!durationCompleted || isLocked) && styles.inputDisabled]}
//           multiline
//           placeholder="Write structured feedback about performance, punctuality, skills, and attitude..."
//           value={remarks}
//           onChangeText={setRemarks}
//           editable={!isLocked && durationCompleted}
//         />
//       </View>

//       {/* Optional: Company Remarks */}
//       <View style={styles.card}>
//         <Text style={styles.cardTitle}>Company Notes (optional)</Text>
//         <TextInput
//           style={[styles.inputSmall, (!durationCompleted || isLocked) && styles.inputDisabled]}
//           placeholder="Internal notes (optional)"
//           value={companyRemarks}
//           onChangeText={setCompanyRemarks}
//           editable={!isLocked && durationCompleted}
//         />
//       </View>

//       {/* Submit */}
//       <TouchableOpacity
//         style={[
//           styles.submitBtn,
//           (!durationCompleted || isLocked) && styles.submitDisabled,
//           loading && { backgroundColor: "#999" },
//         ]}
//         onPress={submitFeedback}
//         disabled={loading || !durationCompleted || isLocked}
//       >
//         {loading ? (
//           <ActivityIndicator color="#fff" />
//         ) : (
//           <Text style={styles.submitText}>Submit Completion</Text>
//         )}
//       </TouchableOpacity>

//       <View style={{ height: 14 }} />
//     </View>
//   );
// };

// export default InterneesFeedback;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#F4F6F8" },

//   header: {
//     padding: 16,
//     backgroundColor: "#fff",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderBottomWidth: 1,
//     borderColor: "#eee",
//   },
//   headerTitle: { fontSize: 18, fontWeight: "800", color: "#111" },

//   card: {
//     backgroundColor: "#fff",
//     marginHorizontal: 16,
//     marginTop: 14,
//     padding: 14,
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: "#eee",
//   },

//   cardTitle: { fontSize: 14, fontWeight: "800", color: "#111", marginBottom: 10 },
//   rowLine: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
//   cardLabel: { color: "#666", fontWeight: "700", fontSize: 13 },
//   cardValue: { color: "#222", fontWeight: "800", fontSize: 13 },

//   ok: { color: "#1BA889" },
//   bad: { color: "#C0392B" },

//   warning: { marginTop: 10, color: "#C0392B", fontWeight: "700", fontSize: 12 },
//   muted: { marginTop: 8, color: "#777", fontSize: 12 },

//   statusRow: { flexDirection: "row", gap: 12 },
//   statusBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
//   statusBtnActive: { backgroundColor: "#1BA889" },
//   statusBtnInactive: { backgroundColor: "#E9EEF2" },
//   statusBtnText: { fontWeight: "800" },
//   statusTextActive: { color: "#fff" },
//   statusTextInactive: { color: "#111" },

//   pickerWrap: {
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     borderRadius: 12,
//     overflow: "hidden",
//   },

//   input: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     height: 130,
//     borderRadius: 12,
//     padding: 12,
//     textAlignVertical: "top",
//     color: "#111",
//   },

//   inputSmall: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     height: 44,
//     borderRadius: 12,
//     paddingHorizontal: 12,
//     color: "#111",
//   },

//   inputDisabled: { backgroundColor: "#F2F2F2", color: "#888" },

//   submitBtn: {
//     backgroundColor: "#1BA889",
//     padding: 15,
//     marginHorizontal: 16,
//     marginTop: 14,
//     borderRadius: 14,
//     alignItems: "center",
//   },
//   submitDisabled: { backgroundColor: "#CFCFCF" },
//   submitText: { color: "#fff", fontSize: 16, fontWeight: "900" },
// });




//////////////////////////////////



import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import axios from "axios";
import BASE_URL from "../../components/Config";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Picker } from "@react-native-picker/picker";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

const InterneesFeedback = ({ route, navigation }) => {
  const { appId } = route.params;

  const [status, setStatus] = useState(""); // completed / not_completed
  const [grade, setGrade] = useState(""); // A/B...
  const [remarks, setRemarks] = useState(""); // feedback text
  const [companyRemarks, setCompanyRemarks] = useState(""); // optional
  const [loading, setLoading] = useState(false);

  const [joiningDate, setJoiningDate] = useState(null);
  const [durationWeeks, setDurationWeeks] = useState(0);
  const [expectedEndDate, setExpectedEndDate] = useState(null);
  const [completionStatus, setCompletionStatus] = useState(null);

  // ✅ Reset so previous internship data doesn't leak into next one
  const resetForm = useCallback(() => {
    setStatus("");
    setGrade("");
    setRemarks("");
    setCompanyRemarks("");

    setJoiningDate(null);
    setDurationWeeks(0);
    setExpectedEndDate(null);
    setCompletionStatus(null);
  }, []);

  const loadExisting = useCallback(async () => {
    try {
      const { data } = await axios.get(`${BASE_URL}/api/attendance/student/${appId}`);
      if (data?.success) {
        setCompletionStatus(data.completion_status);

        // status only if completed/not_completed
        setStatus(
          data.completion_status && data.completion_status !== "ongoing"
            ? data.completion_status
            : ""
        );

        setJoiningDate(data.joining_date || null);
        setDurationWeeks(data.estimated_duration_weeks || 0);
        setExpectedEndDate(data.expected_end_date || null);

        // Existing remarks (if you store in company_remarks)
        setCompanyRemarks(data.company_remarks || "");

        // If you later return these from API, uncomment:
        // setGrade(data.internship_grade || "");
        // setRemarks(data.internship_remarks || "");
      }
    } catch (err) {
      Alert.alert("Error", "Failed to load internship data.");
    }
  }, [appId]);

  // ✅ When appId changes (new internship), reset and reload
  useEffect(() => {
    resetForm();
    loadExisting();
  }, [appId, resetForm, loadExisting]);

  // ✅ When coming back to screen (navigation reuse), refresh too
  useFocusEffect(
    useCallback(() => {
      resetForm();
      loadExisting();
    }, [resetForm, loadExisting])
  );

  const isLocked = useMemo(() => {
    const s = (completionStatus || "").toLowerCase();
    return s === "completed" || s === "not_completed";
  }, [completionStatus]);

  const computedExpectedEndDate = useMemo(() => {
    if (expectedEndDate) return new Date(expectedEndDate);
    if (!joiningDate || !durationWeeks) return null;

    const joining = new Date(joiningDate);
    const weeks = Number(durationWeeks) || 0;
    if (!weeks) return null;

    const expected = new Date(joining);
    expected.setDate(expected.getDate() + weeks * 7);
    return expected;
  }, [expectedEndDate, joiningDate, durationWeeks]);

  const durationCompleted = useMemo(() => {
    if (!computedExpectedEndDate) return false;
    const today = new Date();
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const e = new Date(
      computedExpectedEndDate.getFullYear(),
      computedExpectedEndDate.getMonth(),
      computedExpectedEndDate.getDate()
    );
    return t >= e;
  }, [computedExpectedEndDate]);

  const validate = () => {
    if (!durationCompleted) {
      Alert.alert("Not Allowed", "Internship duration is not completed yet.");
      return false;
    }
    if (isLocked) {
      Alert.alert("Locked", "Feedback is already submitted. Status cannot be changed.");
      return false;
    }
    if (!status) {
      Alert.alert("Validation", "Please select completion status.");
      return false;
    }
    if (!grade) {
      Alert.alert("Validation", "Please select a grade.");
      return false;
    }
    if (!remarks.trim()) {
      Alert.alert("Validation", "Remarks cannot be empty.");
      return false;
    }
    return true;
  };

  const submitFeedback = async () => {
    if (loading) return;
    if (!validate()) return;

    setLoading(true);

    try {
      const res = await axios.post(`${BASE_URL}/api/company/internship/completion`, {
        AppId: appId,
        CompletionStatus: status,
        InternshipGrade: grade,
        Remarks: remarks,
        CompanyRemarks: companyRemarks,
      });

      if (!res.data?.success) {
        Alert.alert("Not Allowed", res.data.message || "Request rejected.");
        return;
      }

      Alert.alert("Success", res.data.message || "Submitted successfully.");
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  const statusBtn = (key, label) => {
    const selected = status === key;
    return (
      <TouchableOpacity
        style={[styles.statusBtn, selected ? styles.statusBtnActive : styles.statusBtnInactive]}
        disabled={isLocked || !durationCompleted}
        onPress={() => setStatus(key)}
        activeOpacity={0.85}
      >
        <Text style={[styles.statusBtnText, selected ? styles.statusTextActive : styles.statusTextInactive]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Ionicons name="arrow-back" size={26} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Internship Completion</Text>
          <View style={{ width: 26 }} />
        </View>

        {/* ✅ FIX: ScrollView so end content always visible */}
        <ScrollView
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Eligibility</Text>
            <View style={styles.rowLine}>
              <Text style={styles.cardLabel}>Expected End Date</Text>
              <Text style={[styles.cardValue, durationCompleted ? styles.ok : styles.bad]}>
                {computedExpectedEndDate ? computedExpectedEndDate.toDateString() : "N/A"}
              </Text>
            </View>

            <View style={styles.rowLine}>
              <Text style={styles.cardLabel}>Duration Completed</Text>
              <Text style={[styles.cardValue, durationCompleted ? styles.ok : styles.bad]}>
                {durationCompleted ? "Yes" : "No"}
              </Text>
            </View>

            <View style={styles.rowLine}>
              <Text style={styles.cardLabel}>Status Locked</Text>
              <Text style={[styles.cardValue, isLocked ? styles.bad : styles.ok]}>
                {isLocked ? "Yes" : "No"}
              </Text>
            </View>

            {!durationCompleted && (
              <Text style={styles.warning}>
                You can submit completion only after the internship duration is completed.
              </Text>
            )}

            {isLocked && (
              <Text style={styles.muted}>
                Feedback already submitted. Status cannot be changed.
              </Text>
            )}
          </View>

          {/* Status */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Completion Status</Text>
            <View style={styles.statusRow}>
              {statusBtn("completed", "Completed")}
              {statusBtn("not_completed", "Not Completed")}
            </View>
          </View>

          {/* Grade */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Internship Grade</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={grade}
                onValueChange={(v) => setGrade(v)}
                enabled={!isLocked && durationCompleted}
              >
                <Picker.Item label="Select grade..." value="" />
                <Picker.Item label="A+" value="A+" />
                <Picker.Item label="A" value="A" />
                <Picker.Item label="B" value="B" />
                <Picker.Item label="C" value="C" />
                <Picker.Item label="D" value="D" />
                <Picker.Item label="F" value="F" />
              </Picker>
            </View>
          </View>

          {/* Remarks */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Remarks</Text>
            <TextInput
              style={[styles.input, (!durationCompleted || isLocked) && styles.inputDisabled]}
              multiline
              placeholder="Write structured feedback about performance, punctuality, skills, and attitude..."
              value={remarks}
              onChangeText={setRemarks}
              editable={!isLocked && durationCompleted}
              textAlignVertical="top"
            />
          </View>

          {/* Company Remarks */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Company Notes (optional)</Text>
            <TextInput
              style={[styles.inputSmall, (!durationCompleted || isLocked) && styles.inputDisabled]}
              placeholder="Internal notes (optional)"
              value={companyRemarks}
              onChangeText={setCompanyRemarks}
              editable={!isLocked && durationCompleted}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[
              styles.submitBtn,
              (!durationCompleted || isLocked) && styles.submitDisabled,
              loading && { backgroundColor: "#999" },
            ]}
            onPress={submitFeedback}
            disabled={loading || !durationCompleted || isLocked}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>Submit Completion</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 14 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default InterneesFeedback;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F8" },

  header: {
    padding: 16,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#111" },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#eee",
  },

  cardTitle: { fontSize: 14, fontWeight: "800", color: "#111", marginBottom: 10 },
  rowLine: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  cardLabel: { color: "#666", fontWeight: "700", fontSize: 13 },
  cardValue: { color: "#222", fontWeight: "800", fontSize: 13 },

  ok: { color: "#1BA889" },
  bad: { color: "#C0392B" },

  warning: { marginTop: 10, color: "#C0392B", fontWeight: "700", fontSize: 12 },
  muted: { marginTop: 8, color: "#777", fontSize: 12 },

  statusRow: { flexDirection: "row", gap: 12 },
  statusBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  statusBtnActive: { backgroundColor: "#1BA889" },
  statusBtnInactive: { backgroundColor: "#E9EEF2" },
  statusBtnText: { fontWeight: "800" },
  statusTextActive: { color: "#fff" },
  statusTextInactive: { color: "#111" },

  pickerWrap: {
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 12,
    overflow: "hidden",
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E9EEF2",
    height: 130,
    borderRadius: 12,
    padding: 12,
    color: "#111",
  },

  inputSmall: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E9EEF2",
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    color: "#111",
  },

  inputDisabled: { backgroundColor: "#F2F2F2", color: "#888" },

  submitBtn: {
    backgroundColor: "#1BA889",
    padding: 15,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  submitDisabled: { backgroundColor: "#CFCFCF" },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "900" },
});





// import React, { useEffect, useMemo, useState, useCallback } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ActivityIndicator,
//   StyleSheet,
//   Alert,
//   ScrollView,
//   KeyboardAvoidingView,
//   Platform,
// } from "react-native";
// import axios from "axios";
// import BASE_URL from "../../components/Config";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { Picker } from "@react-native-picker/picker";
// import { useFocusEffect } from "@react-navigation/native";
// import { SafeAreaView } from "react-native-safe-area-context";


// // ===== Radio Button Component =====
// const RadioGroup = ({ options, selected, setSelected }) => {
//   return (
//     <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
//       {options.map((opt) => (
//         <TouchableOpacity
//           key={opt.toString()}
//           style={styles.radioWrapper}
//           onPress={() => setSelected(opt)}
//         >
//           <View
//             style={[
//               styles.radioCircle,
//               selected === opt && styles.radioCircleSelected,
//             ]}
//           >
//             {selected === opt && <View style={styles.radioCircleFill} />}
//           </View>
//           <Text
//             style={[
//               styles.radioLabel,
//               selected === opt && styles.radioLabelSelected,
//             ]}
//           >
//             {opt}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );
// };

// // ===== Checkbox Component =====
// const CheckBoxGroup = ({ options, selectedValues, setSelectedValues }) => {
//   const toggle = (value) => {
//     if (selectedValues.includes(value)) {
//       setSelectedValues(selectedValues.filter((v) => v !== value));
//     } else {
//       setSelectedValues([...selectedValues, value]);
//     }
//   };

//   return (
//     <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
//       {options.map((opt) => (
//         <TouchableOpacity
//           key={opt}
//           style={styles.checkboxWrapper}
//           onPress={() => toggle(opt)}
//         >
//           <View
//             style={[
//               styles.checkboxBox,
//               selectedValues.includes(opt) && styles.checkboxBoxSelected,
//             ]}
//           />
//           <Text
//             style={[
//               styles.checkboxLabel,
//               selectedValues.includes(opt) && styles.checkboxLabelSelected,
//             ]}
//           >
//             {opt}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );
// };

// const InterneesFeedback = ({ route, navigation }) => {
//   const { appId } = route.params;

//   const [status, setStatus] = useState(""); // completed / not_completed
//   const [grade, setGrade] = useState(""); // A/B...
//   const [remarks, setRemarks] = useState(""); // feedback text
//   const [companyRemarks, setCompanyRemarks] = useState(""); // optional
//   const [loading, setLoading] = useState(false);

//   const [joiningDate, setJoiningDate] = useState(null);
//   const [durationWeeks, setDurationWeeks] = useState(0);
//   const [expectedEndDate, setExpectedEndDate] = useState(null);
//   const [completionStatus, setCompletionStatus] = useState(null);

//   /////

//   const [taskDone, setTaskDone] = useState(null);
//   const [professionalism, setProfessionalism] = useState(null);
//   const [communication, setCommunication] = useState(null);
//   const [punctuality, setPunctuality] = useState(null);
//   const [teamwork, setTeamwork] = useState(null);
//   const [initiative, setInitiative] = useState(null);
//   const [strengths, setStrengths] = useState([]);
//   const [weakAreas, setWeakAreas] = useState([]);
//   const [overallRemarks, setOverallRemarks] = useState("");

//   const strengthsOptions = [
//     "Technical Knowledge",
//     "Team Player",
//     "Problem Solving",
//     "Creativity",
//     "Adaptability",
//   ];

//   const weakAreasOptions = [
//     "Time Management",
//     "Communication",
//     "Consistency",
//     "Attention to Detail",
//     "Confidence",
//   ];

//   const ratingsOptions = ['A' , 'B'  , 'C' , 'D' , 'F'];

//   ///

//   // ✅ Reset so previous internship data doesn't leak into next one
//   const resetForm = useCallback(() => {
//     setStatus("");
//     setGrade("");
//     setRemarks("");
//     setCompanyRemarks("");

//     setJoiningDate(null);
//     setDurationWeeks(0);
//     setExpectedEndDate(null);
//     setCompletionStatus(null);
//   }, []);

//   const loadExisting = useCallback(async () => {
//     try {
//       const { data } = await axios.get(`${BASE_URL}/api/attendance/student/${appId}`);
//       if (data?.success) {
//         setCompletionStatus(data.completion_status);

//         // status only if completed/not_completed
//         setStatus(
//           data.completion_status && data.completion_status !== "ongoing"
//             ? data.completion_status
//             : ""
//         );

//         setJoiningDate(data.joining_date || null);
//         setDurationWeeks(data.estimated_duration_weeks || 0);
//         setExpectedEndDate(data.expected_end_date || null);

//         // Existing remarks (if you store in company_remarks)
//         setCompanyRemarks(data.company_remarks || "");

//         // If you later return these from API, uncomment:
//         // setGrade(data.internship_grade || "");
//         // setRemarks(data.internship_remarks || "");
//       }
//     } catch (err) {
//       Alert.alert("Error", "Failed to load internship data.");
//     }
//   }, [appId]);

//   // ✅ When appId changes (new internship), reset and reload
//   useEffect(() => {
//     resetForm();
//     loadExisting();
//   }, [appId, resetForm, loadExisting]);

//   // ✅ When coming back to screen (navigation reuse), refresh too
//   useFocusEffect(
//     useCallback(() => {
//       resetForm();
//       loadExisting();
//     }, [resetForm, loadExisting])
//   );

//   const isLocked = useMemo(() => {
//     const s = (completionStatus || "").toLowerCase();
//     return s === "completed" || s === "not_completed";
//   }, [completionStatus]);

//   const computedExpectedEndDate = useMemo(() => {
//     if (expectedEndDate) return new Date(expectedEndDate);
//     if (!joiningDate || !durationWeeks) return null;

//     const joining = new Date(joiningDate);
//     const weeks = Number(durationWeeks) || 0;
//     if (!weeks) return null;

//     const expected = new Date(joining);
//     expected.setDate(expected.getDate() + weeks * 7);
//     return expected;
//   }, [expectedEndDate, joiningDate, durationWeeks]);

//   const durationCompleted = useMemo(() => {
//     if (!computedExpectedEndDate) return false;
//     const today = new Date();
//     const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
//     const e = new Date(
//       computedExpectedEndDate.getFullYear(),
//       computedExpectedEndDate.getMonth(),
//       computedExpectedEndDate.getDate()
//     );
//     return t >= e;
//   }, [computedExpectedEndDate]);

//   const validate = () => {
//     if (!durationCompleted) {
//       Alert.alert("Not Allowed", "Internship duration is not completed yet.");
//       return false;
//     }
//     if (isLocked) {
//       Alert.alert("Locked", "Feedback is already submitted. Status cannot be changed.");
//       return false;
//     }
//     if (!status) {
//       Alert.alert("Validation", "Please select completion status.");
//       return false;
//     }
//     if (!grade) {
//       Alert.alert("Validation", "Please select a grade.");
//       return false;
//     }
//     if (!remarks.trim()) {
//       Alert.alert("Validation", "Remarks cannot be empty.");
//       return false;
//     }
//     return true;
//   };

//   const submitFeedback = async () => {
//     if (loading) return;
//     if (!validate()) return;

//     setLoading(true);

//     try {
//       const res = await axios.post(`${BASE_URL}/api/company/internship/completion`, {
//         AppId: appId,
//         CompletionStatus: status,
//         InternshipGrade: grade,
//         Remarks: remarks,
//         CompanyRemarks: companyRemarks,
//       });

//       if (!res.data?.success) {
//         Alert.alert("Not Allowed", res.data.message || "Request rejected.");
//         return;
//       }

//       Alert.alert("Success", res.data.message || "Submitted successfully.");
//       navigation.goBack();
//     } catch (err) {
//       Alert.alert("Error", "Submission failed.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const statusBtn = (key, label) => {
//     const selected = status === key;
//     return (
//       <TouchableOpacity
//         style={[styles.statusBtn, selected ? styles.statusBtnActive : styles.statusBtnInactive]}
//         disabled={isLocked || !durationCompleted}
//         onPress={() => setStatus(key)}
//         activeOpacity={0.85}
//       >
//         <Text style={[styles.statusBtnText, selected ? styles.statusTextActive : styles.statusTextInactive]}>
//           {label}
//         </Text>
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <KeyboardAvoidingView
//         style={{ flex: 1 }}
//         behavior={Platform.OS === "ios" ? "padding" : undefined}
//       >
//         {/* Header */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.8}>
//             <Ionicons name="arrow-back" size={26} />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>Internship Completion</Text>
//           <View style={{ width: 26 }} />
//         </View>

//         {/* ✅ FIX: ScrollView so end content always visible */}
//         <ScrollView
//           contentContainerStyle={{ paddingBottom: 24 }}
//           showsVerticalScrollIndicator={false}
//         >
//           Info
//           <View style={styles.card}>
//             {/* <Text style={styles.cardTitle}>Eligibility</Text>
//             <View style={styles.rowLine}>
//               <Text style={styles.cardLabel}>Expected End Date</Text>
//               <Text style={[styles.cardValue, durationCompleted ? styles.ok : styles.bad]}>
//                 {computedExpectedEndDate ? computedExpectedEndDate.toDateString() : "N/A"}
//               </Text>
//             </View>

//             <View style={styles.rowLine}>
//               <Text style={styles.cardLabel}>Duration Completed</Text>
//               <Text style={[styles.cardValue, durationCompleted ? styles.ok : styles.bad]}>
//                 {durationCompleted ? "Yes" : "No"}
//               </Text>
//             </View>

//             <View style={styles.rowLine}>
//               <Text style={styles.cardLabel}>Status Locked</Text>
//               <Text style={[styles.cardValue, isLocked ? styles.bad : styles.ok]}>
//                 {isLocked ? "Yes" : "No"}
//               </Text>
//             </View> */}

//             {!durationCompleted && (
//               <Text style={styles.warning}>
//                 You can submit completion only after the internship duration is completed.
//               </Text>
//             )}

//             {isLocked && (
//               <Text style={styles.muted}>
//                 Feedback already submitted. Status cannot be changed.
//               </Text>
//             )}
//           </View>
//                   <Text style={styles.label}>Task Done</Text>
//         <RadioGroup
//           options={["Task Not Completed", "Task Partially Completed" , "Task Completed"]}
//           selected={taskDone}
//           setSelected={setTaskDone}
//         />{
//           taskDone ==="Task Not Completed" 
          
          
//         }
//           <Text style={styles.label}>TeamWork</Text>
//                  <RadioGroup
//                    options={ratingsOptions}
//                    selected={professionalism}
//                    setSelected={setProfessionalism}
//                  />

//         {/* <Text style={styles.label}>Task Done</Text>
//         <RadioGroup
//           options={["Task Not Completed", "Task Partially Completed" , "Task Completed"]}
//           selected={taskDone}
//           setSelected={setTaskDone}
//         /> */}
//           {/* Status */}
//           {/* <View style={styles.card}>
//             <Text style={styles.cardTitle}>Completion Status</Text>
//             <View style={styles.statusRow}>
//               {statusBtn("completed", "Completed")}
//               {statusBtn("not_completed", "Not Completed")}
//             </View>
//           </View> */}

//           {/* Grade
//           <View style={styles.card}>
//             <Text style={styles.cardTitle}>Internship Grade</Text>
//             <View style={styles.pickerWrap}>
//               <Picker
//                 selectedValue={grade}
//                 onValueChange={(v) => setGrade(v)}
//                 enabled={!isLocked && durationCompleted}
//               >
//                 <Picker.Item label="Select grade..." value="" />
//                 <Picker.Item label="A+" value="A+" />
//                 <Picker.Item label="A" value="A" />
//                 <Picker.Item label="B" value="B" />
//                 <Picker.Item label="C" value="C" />
//                 <Picker.Item label="D" value="D" />
//                 <Picker.Item label="F" value="F" />
//               </Picker>
//             </View>
//           </View>

//           {/* Remarks */}
//           {/* <View style={styles.card}>
//             <Text style={styles.cardTitle}>Remarks</Text>
//             <TextInput
//               style={[styles.input, (!durationCompleted || isLocked) && styles.inputDisabled]}
//               multiline
//               placeholder="Write structured feedback about performance, punctuality, skills, and attitude..."
//               value={remarks}
//               onChangeText={setRemarks}
//               editable={!isLocked && durationCompleted}
//               textAlignVertical="top"
//             />
//           </View> */}

//           {/* Company Remarks */}
//           {/* <View style={styles.card}>
//             <Text style={styles.cardTitle}>Company Notes (optional)</Text>
//             <TextInput
//               style={[styles.inputSmall, (!durationCompleted || isLocked) && styles.inputDisabled]}
//               placeholder="Internal notes (optional)"
//               value={companyRemarks}
//               onChangeText={setCompanyRemarks}
//               editable={!isLocked && durationCompleted}
//             /> */}
//           {/* </View> */} */

//           {/* Submit */}
//           <TouchableOpacity
//             style={[
//               styles.submitBtn,
//               (!durationCompleted || isLocked) && styles.submitDisabled,
//               loading && { backgroundColor: "#999" },
//             ]}
//             onPress={submitFeedback}
//             disabled={loading || !durationCompleted || isLocked}
//             activeOpacity={0.9}
//           >
//             {loading ? (
//               <ActivityIndicator color="#fff" />
//             ) : (
//               <Text style={styles.submitText}>Submit Completion</Text>
//             )}
//           </TouchableOpacity>

//           <View style={{ height: 14 }} />
//         </ScrollView>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// };

// export default InterneesFeedback;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#F4F6F8" },

//   header: {
//     padding: 16,
//     backgroundColor: "#fff",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderBottomWidth: 1,
//     borderColor: "#eee",
//   },
//   headerTitle: { fontSize: 18, fontWeight: "800", color: "#111" },

//   card: {
//     backgroundColor: "#fff",
//     marginHorizontal: 16,
//     marginTop: 14,
//     padding: 14,
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: "#eee",
//   },

//   cardTitle: { fontSize: 14, fontWeight: "800", color: "#111", marginBottom: 10 },
//   rowLine: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
//   cardLabel: { color: "#666", fontWeight: "700", fontSize: 13 },
//   cardValue: { color: "#222", fontWeight: "800", fontSize: 13 },

//   ok: { color: "#1BA889" },
//   bad: { color: "#C0392B" },

//   warning: { marginTop: 10, color: "#C0392B", fontWeight: "700", fontSize: 12 },
//   muted: { marginTop: 8, color: "#777", fontSize: 12 },

//   statusRow: { flexDirection: "row", gap: 12 },
//   statusBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
//   statusBtnActive: { backgroundColor: "#1BA889" },
//   statusBtnInactive: { backgroundColor: "#E9EEF2" },
//   statusBtnText: { fontWeight: "800" },
//   statusTextActive: { color: "#fff" },
//   statusTextInactive: { color: "#111" },

//   pickerWrap: {
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     borderRadius: 12,
//     overflow: "hidden",
//   },

//   input: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     height: 130,
//     borderRadius: 12,
//     padding: 12,
//     color: "#111",
//   },

//   inputSmall: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E9EEF2",
//     height: 44,
//     borderRadius: 12,
//     paddingHorizontal: 12,
//     color: "#111",
//   },

//   inputDisabled: { backgroundColor: "#F2F2F2", color: "#888" },

//   submitBtn: {
//     backgroundColor: "#1BA889",
//     padding: 15,
//     marginHorizontal: 16,
//     marginTop: 14,
//     borderRadius: 14,
//     alignItems: "center",
//   },
//   submitDisabled: { backgroundColor: "#CFCFCF" },
//   submitText: { color: "#fff", fontSize: 16, fontWeight: "900" },
//   label: { fontWeight: "600", fontSize: 15, color: "#333", marginTop: 15 },
//   textArea: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 8,
//     padding: 10,
//     minHeight: 50,
//     marginTop: 6,
//     backgroundColor: "#fafafa",
//     textAlignVertical: "top",
//   },
//   radioWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 4 },
//   radioCircle: {
//     width: 24,
//     height: 24,
//     borderRadius: 12,
//     borderWidth: 2,
//     borderColor: "#4AE9C8",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   radioCircleSelected: { borderColor: "#28a745" },
//   radioCircleFill: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#28a745" },
//   radioLabel: { marginLeft: 6, fontSize: 14, color: "#555", fontWeight: "500" },
//   radioLabelSelected: { color: "#28a745", fontWeight: "700" },
//   checkboxWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 6 },
//   checkboxBox: { width: 20, height: 20, borderWidth: 2, borderColor: "#4AE9C8", borderRadius: 4 },
//   checkboxBoxSelected: { backgroundColor: "#28a745", borderColor: "#28a745" },
//   checkboxLabel: { marginLeft: 6, color: "#555", fontWeight: "500" },
//   checkboxLabelSelected: { color: "#28a745", fontWeight: "700" },
//   submitBtn: { backgroundColor: "#28a745", paddingVertical: 14, borderRadius: 10, marginVertical: 20, alignItems: "center" },
//   submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },

// });


// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   StyleSheet,
//   Alert,
// } from "react-native";
// import CompanyHeader from "../../components/CompanyHeader";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import BASE_URL from "../../components/Config";

// // ===== Radio Button Component =====
// const RadioGroup = ({ options, selected, setSelected }) => {
//   return (
//     <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
//       {options.map((opt) => (
//         <TouchableOpacity
//           key={opt.toString()}
//           style={styles.radioWrapper}
//           onPress={() => setSelected(opt)}
//         >
//           <View
//             style={[
//               styles.radioCircle,
//               selected === opt && styles.radioCircleSelected,
//             ]}
//           >
//             {selected === opt && <View style={styles.radioCircleFill} />}
//           </View>
//           <Text
//             style={[
//               styles.radioLabel,
//               selected === opt && styles.radioLabelSelected,
//             ]}
//           >
//             {opt}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );
// };

// // ===== Checkbox Component =====
// const CheckBoxGroup = ({ options, selectedValues, setSelectedValues }) => {
//   const toggle = (value) => {
//     if (selectedValues.includes(value)) {
//       setSelectedValues(selectedValues.filter((v) => v !== value));
//     } else {
//       setSelectedValues([...selectedValues, value]);
//     }
//   };

//   return (
//     <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
//       {options.map((opt) => (
//         <TouchableOpacity
//           key={opt}
//           style={styles.checkboxWrapper}
//           onPress={() => toggle(opt)}
//         >
//           <View
//             style={[
//               styles.checkboxBox,
//               selectedValues.includes(opt) && styles.checkboxBoxSelected,
//             ]}
//           />
//           <Text
//             style={[
//               styles.checkboxLabel,
//               selectedValues.includes(opt) && styles.checkboxLabelSelected,
//             ]}
//           >
//             {opt}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );
// };

// const FeedbackScreen = ({ navigation, route }) => {
//   const { appId, jobId, studentRegNo, studentName } = route.params;

//   const [taskDone, setTaskDone] = useState(null);
//   const [professionalism, setProfessionalism] = useState(null);
//   const [communication, setCommunication] = useState(null);
//   const [punctuality, setPunctuality] = useState(null);
//   const [teamwork, setTeamwork] = useState(null);
//   const [initiative, setInitiative] = useState(null);
//   const [strengths, setStrengths] = useState([]);
//   const [weakAreas, setWeakAreas] = useState([]);
//   const [overallRemarks, setOverallRemarks] = useState("");

//   const strengthsOptions = [
//     "Technical Knowledge",
//     "Team Player",
//     "Problem Solving",
//     "Creativity",
//     "Adaptability",
//   ];

//   const weakAreasOptions = [
//     "Time Management",
//     "Communication",
//     "Consistency",
//     "Attention to Detail",
//     "Confidence",
//   ];

//   const ratingsOptions = [1, 2, 3, 4, 5];

//   const submitFeedback = async () => {
//     if (
//       // taskDone === null ||
//       professionalism === null ||
//       communication === null ||
//       punctuality === null ||
//       teamwork === null ||
//       initiative === null
//     ) {
//       Alert.alert("Error", "Please fill all required fields and ratings.");
//       return;
//     }

//     try {
//       const companyId = await AsyncStorage.getItem("companyId");
//       const res = await fetch(`${BASE_URL}/api/task/companyfeedback`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           AppId: appId,
//           JobInternId: jobId,
//           StudentRegNo: studentRegNo,
//           CompanyId: companyId,
//           // CompletionStatus: "completed",
//           // TaskPerformance: taskDone,
//           ProfessionalismRating: professionalism,
//           CommunicationRating: communication,
//           PunctualityRating: punctuality,
//           TeamworkRating: teamwork,
//           InitiativeRating: initiative,
//           // Strengths: strengths.join(", "),
//           // WeakAreas: weakAreas.join(", "),
//           // OverallRemarks: overallRemarks,
//         }),
//       });

//       const data = await res.json();
//       if (res.ok && data.success) {
//         Alert.alert("Success", "Feedback submitted successfully.");
//         navigation.goBack();
//       } else {
//         Alert.alert("Error", data.message || "Failed to submit feedback.");
//       }
//     } catch (err) {
//       console.log(err);
//       Alert.alert("Error", "Network error.");
//     }
//   };

//   return (
//     <View style={{ flex: 1, backgroundColor: "#fff" }}>
//       <CompanyHeader
//         navigation={navigation}
//         title={`Feedback - ${studentName}`}
//         showBack
//       />
//       <ScrollView contentContainerStyle={{ padding: 16 }}>
//         {/* <Text style={styles.label}>Task Done</Text>
//         <RadioGroup
//           options={["Done", "Not Done"]}
//           selected={taskDone}
//           setSelected={setTaskDone}
//         /> */}

//         <Text style={styles.label}>TeamWork</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={professionalism}
//           setSelected={setProfessionalism}
//         />

//         <Text style={styles.label}>Communication</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={communication}
//           setSelected={setCommunication}
//         />

//         <Text style={styles.label}>Deadline Management</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={punctuality}
//           setSelected={setPunctuality}
//         />

//         <Text style={styles.label}>Development</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={teamwork}
//           setSelected={setTeamwork}
//         />

//         <Text style={styles.label}>EThics</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={initiative}
//           setSelected={setInitiative}
//         />

//         {/* <Text style={styles.label}>Strengths</Text>
//         <CheckBoxGroup
//           options={strengthsOptions}
//           selectedValues={strengths}
//           setSelectedValues={setStrengths}
//         />

//         <Text style={styles.label}>Weak Areas</Text>
//         <CheckBoxGroup
//           options={weakAreasOptions}
//           selectedValues={weakAreas}
//           setSelectedValues={setWeakAreas}
//         />

//         <Text style={styles.label}>Overall Remarks</Text>
//         <TextInput
//           placeholder="Overall comment"
//           value={overallRemarks}
//           onChangeText={setOverallRemarks}
//           multiline
//           style={styles.textArea}
//         /> */}

//         <TouchableOpacity style={styles.submitBtn} onPress={submitFeedback}>
//           <Text style={styles.submitBtnText}>Submit Feedback</Text>
//         </TouchableOpacity>
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   label: { fontWeight: "600", fontSize: 15, color: "#333", marginTop: 15 },
//   textArea: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 8,
//     padding: 10,
//     minHeight: 50,
//     marginTop: 6,
//     backgroundColor: "#fafafa",
//     textAlignVertical: "top",
//   },
//   radioWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 4 },
//   radioCircle: {
//     width: 24,
//     height: 24,
//     borderRadius: 12,
//     borderWidth: 2,
//     borderColor: "#4AE9C8",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   radioCircleSelected: { borderColor: "#28a745" },
//   radioCircleFill: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#28a745" },
//   radioLabel: { marginLeft: 6, fontSize: 14, color: "#555", fontWeight: "500" },
//   radioLabelSelected: { color: "#28a745", fontWeight: "700" },
//   checkboxWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 6 },
//   checkboxBox: { width: 20, height: 20, borderWidth: 2, borderColor: "#4AE9C8", borderRadius: 4 },
//   checkboxBoxSelected: { backgroundColor: "#28a745", borderColor: "#28a745" },
//   checkboxLabel: { marginLeft: 6, color: "#555", fontWeight: "500" },
//   checkboxLabelSelected: { color: "#28a745", fontWeight: "700" },
//   submitBtn: { backgroundColor: "#28a745", paddingVertical: 14, borderRadius: 10, marginVertical: 20, alignItems: "center" },
//   submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
// });

// export default FeedbackScreen;