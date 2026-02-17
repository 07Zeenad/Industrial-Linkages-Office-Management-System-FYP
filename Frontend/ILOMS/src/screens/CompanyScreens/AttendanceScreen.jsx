// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   Image,
//   Alert,
//   ActivityIndicator,
//   FlatList,
// } from "react-native";
// import MaterialIcons from "react-native-vector-icons/MaterialIcons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Picker } from "@react-native-picker/picker";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import axios from "axios";
// import BASE_URL from "../../components/Config";

// const AttendanceScreen = ({ navigation }) => {
//   const [companyLogo, setCompanyLogo] = useState(null);
//   const [jobs, setJobs] = useState([]);
//   const [selectedJobId, setSelectedJobId] = useState(null);
//   const [jobsLoading, setJobsLoading] = useState(true);

//   const [students, setStudents] = useState([]);
//   const [studentsLoading, setStudentsLoading] = useState(false);

//   const [attendanceDate, setAttendanceDate] = useState(new Date());
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   const [attendanceMap, setAttendanceMap] = useState({});
//   const [attendanceSummary, setAttendanceSummary] = useState(null);
//   const [markingIds, setMarkingIds] = useState({});

//   /* ===================== HELPERS ===================== */

//   const isWeekend = (date) => {
//     const d = date.getDay();
//     return d === 0 || d === 6;
//   };

//   const isOutOfDuration = (student, date) => {
//     if (!student.joining_date || !student.estimated_duration_weeks) return false;

//     const joinDate = new Date(student.joining_date);
//     const endDate = new Date(joinDate);
//     endDate.setDate(joinDate.getDate() + student.estimated_duration_weeks * 7);

//     return date < joinDate || date > endDate;
//   };

//   const getButtonColor = (appId, type) => {
//     if (!attendanceMap[appId]) return "#B0B0B0";
//     return attendanceMap[appId] === type ? "#2ECC71" : "#B0B0B0";
//   };

//   /* ===================== INIT ===================== */

//   useEffect(() => {
//     fetchCompanyLogo();
//     fetchJobs();
//   }, []);

//   const fetchCompanyLogo = async () => {
//     try {
//       const companyId = await AsyncStorage.getItem("companyId");
//       if (!companyId) return;

//       const { data } = await axios.get(`${BASE_URL}/api/company/${companyId}`);
//       if (data?.c_logo) {
//         setCompanyLogo(`${BASE_URL}${data.c_logo.replace(/\\/g, "/")}`);
//       }
//     } catch {}
//   };

//   const fetchJobs = async () => {
//     setJobsLoading(true);
//     try {
//       const { data } = await axios.get(`${BASE_URL}/api/attendance/jobs`);
//       setJobs(data.jobs || []);
//     } catch {
//       Alert.alert("Error", "Unable to load jobs");
//     } finally {
//       setJobsLoading(false);
//     }
//   };

//   /* ===================== LOAD STUDENTS ===================== */

//   const loadStudents = async () => {
//     if (!selectedJobId) {
//       Alert.alert("Select Job", "Please select a job first");
//       return;
//     }

//     setStudentsLoading(true);
//     try {
//       const { data } = await axios.get(
//         `${BASE_URL}/api/attendance/internship/${selectedJobId}/joinedstudents`
//       );

//       setStudents(data?.Students || []);
//       fetchAttendanceForDate(attendanceDate);
//     } catch {
//       Alert.alert("Network Error", "Unable to load students");
//       setStudents([]);
//     } finally {
//       setStudentsLoading(false);
//     }
//   };

//   /* ===================== ATTENDANCE ===================== */

//   const fetchAttendanceForDate = async (date) => {
//     if (!selectedJobId) return;

//     try {
//       const dateStr = date.toISOString().split("T")[0];
//       const { data } = await axios.get(
//         `${BASE_URL}/api/attendance/job/${selectedJobId}/date/${dateStr}`
//       );

//       const map = {};
//       data.students.forEach((s) => (map[s.app_id] = s.status));
//       setAttendanceMap(map);
//     } catch {
//       setAttendanceMap({});
//     }
//   };

//   const markAttendance = async (appId, status) => {
//     if (markingIds[appId]) return;

//     const student = students.find((s) => s.app_id === appId);

//     /* ❌ Weekend block */
//     if (isWeekend(attendanceDate)) {
//       Alert.alert("Day Off", "Attendance cannot be marked on weekends.");
//       return;
//     }

//     /* ❌ Duration block */
//     if (student && isOutOfDuration(student, attendanceDate)) {
//       Alert.alert(
//         "Duration Out",
//         "Attendance cannot be marked outside internship duration."
//       );
//       return;
//     }

//     try {
//       setMarkingIds((p) => ({ ...p, [appId]: true }));

//       await axios.post(
//         `${BASE_URL}/api/attendance/internship/${selectedJobId}/attendance`,
//         {
//           AppId: appId,
//           AttendanceDate: attendanceDate,
//           AttendanceStatus: status,
//         }
//       );

//       setAttendanceMap((p) => ({ ...p, [appId]: status }));
//       Alert.alert("Success", "Attendance marked successfully");
//     } catch {
//       Alert.alert("Error", "Unable to mark attendance");
//     } finally {
//       setMarkingIds((p) => ({ ...p, [appId]: false }));
//     }
//   };

//   /* ===================== UI ===================== */

//   const renderStudent = ({ item }) => (
//     <View style={styles.card}>
//       <Text style={styles.name}>
//         {item.St_firstname} {item.St_lastname}
//       </Text>
//       <Text style={styles.info}>Email: {item.s_email}</Text>
//       <Text style={styles.info}>Joining: {item.joining_date?.split("T")[0]}</Text>
//       <Text style={styles.info}>
//         Duration: {item.estimated_duration_weeks} weeks
//       </Text>

//       <View style={styles.attendanceButtons}>
//         {["present", "absent", "leave"].map((t) => (
//           <TouchableOpacity
//             key={t}
//             style={[styles.btn, { backgroundColor: getButtonColor(item.app_id, t) }]}
//             onPress={() => markAttendance(item.app_id, t)}
//             disabled={markingIds[item.app_id]}
//           >
//             <Text style={styles.btnText}>{t.toUpperCase()}</Text>
//           </TouchableOpacity>
//         ))}
//       </View>
//     </View>
//   );

//   return (
//     <View style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <MaterialIcons name="arrow-back" size={26} />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Manage Attendance</Text>
//         {companyLogo && <Image source={{ uri: companyLogo }} style={styles.logo} />}
//       </View>

//       <View style={styles.body}>
//         {jobsLoading ? (
//           <ActivityIndicator size="large" />
//         ) : (
//           <>
//             <Picker selectedValue={selectedJobId} onValueChange={setSelectedJobId}>
//               <Picker.Item label="Select Job" value={null} />
//               {jobs.map((j) => (
//                 <Picker.Item
//                   key={j.jobintern_id}
//                   label={j.jobintern_title}
//                   value={j.jobintern_id}
//                 />
//               ))}
//             </Picker>

//             <TouchableOpacity onPress={() => setShowDatePicker(true)}>
//               <Text style={styles.date}>
//                 {attendanceDate.toISOString().split("T")[0]}
//               </Text>
//             </TouchableOpacity>

//             {showDatePicker && (
//               <DateTimePicker
//                 value={attendanceDate}
//                 mode="date"
//                 onChange={(e, d) => {
//                   setShowDatePicker(false);
//                   if (d) {
//                     setAttendanceDate(d);
//                     fetchAttendanceForDate(d);
//                   }
//                 }}
//               />
//             )}

//             <TouchableOpacity style={styles.loadBtn} onPress={loadStudents}>
//               <Text style={styles.loadBtnText}>Load Students</Text>
//             </TouchableOpacity>

//             {studentsLoading ? (
//               <ActivityIndicator />
//             ) : (
//               <FlatList
//                 data={students}
//                 keyExtractor={(i) => i.app_id.toString()}
//                 renderItem={renderStudent}
//               />
//             )}
//           </>
//         )}
//       </View>
//     </View>
//   );
// };

// export default AttendanceScreen;

// /* ===================== STYLES ===================== */

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   header: { flexDirection: "row", padding: 12, alignItems: "center" },
//   headerTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "600" },
//   logo: { width: 36, height: 36, borderRadius: 18 },
//   body: { padding: 12, flex: 1 },
//   date: { padding: 10, borderWidth: 1, marginVertical: 10 },
//   loadBtn: {
//     backgroundColor: "#4AE9C8",
//     padding: 10,
//     borderRadius: 6,
//     marginVertical: 10,
//     alignItems: "center",
//   },
//   loadBtnText: { color: "#fff", fontWeight: "bold" },
//   card: { borderWidth: 1, padding: 10, marginVertical: 5, borderRadius: 6 },
//   name: { fontWeight: "bold" },
//   info: { fontSize: 12 },
//   attendanceButtons: { flexDirection: "row", marginTop: 5 },
//   btn: { flex: 1, padding: 6, marginHorizontal: 2, borderRadius: 4 },
//   btnText: { color: "#fff", fontSize: 12, textAlign: "center" },
// });

import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  FlatList,
} from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import axios from "axios";
import BASE_URL from "../../components/Config";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const AttendanceScreen = ({ navigation }) => {
  const [companyLogo, setCompanyLogo] = useState(null);

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [jobsLoading, setJobsLoading] = useState(true);

  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  const [attendanceDate, setAttendanceDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [attendanceMap, setAttendanceMap] = useState({});
  const [markingIds, setMarkingIds] = useState({});

  // ✅ Selection mode (bulk)
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  // ✅ Bulk progress + safety
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0, status: "" });

  const dateStr = useMemo(() => attendanceDate.toISOString().split("T")[0], [attendanceDate]);
  const selectedCount = useMemo(() => selectedIds.size, [selectedIds]);

  /* ===================== HELPERS ===================== */

  const isWeekend = (date) => {
    const d = date.getDay();
    return d === 0 || d === 6;
  };

  const isOutOfDuration = (student, date) => {
    if (!student?.joining_date || !student?.estimated_duration_weeks) return false;

    const joinDate = new Date(student.joining_date);
    const endDate = new Date(joinDate);
    endDate.setDate(joinDate.getDate() + student.estimated_duration_weeks * 7);

    return date < joinDate || date > endDate;
  };

  const getButtonColor = (appId, type) => {
    if (!attendanceMap[appId]) return "#B0B0B0";
    return attendanceMap[appId] === type ? "#1BA889" : "#B0B0B0";
  };

  const toggleSelectMode = () => {
    setSelectionMode((p) => {
      const next = !p;
      if (!next) setSelectedIds(new Set());
      return next;
    });
  };

  const toggleSelectOne = (appId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(appId)) next.delete(appId);
      else next.add(appId);
      return next;
    });
  };

  const selectAll = () => setSelectedIds(new Set(students.map((s) => s.app_id)));
  const clearSelection = () => setSelectedIds(new Set());

  const markedCount = useMemo(() => {
    // for current date only (attendanceMap is per selected date)
    return students.reduce((acc, s) => acc + (attendanceMap[s.app_id] ? 1 : 0), 0);
  }, [students, attendanceMap]);

  const pendingCount = useMemo(() => Math.max(0, students.length - markedCount), [students.length, markedCount]);

  const safeDisableMainActions = useMemo(
    () => jobsLoading || studentsLoading || bulkLoading,
    [jobsLoading, studentsLoading, bulkLoading]
  );

  /* ===================== INIT ===================== */

  useEffect(() => {
    fetchCompanyLogo();
    fetchJobs();
  }, []);

  const fetchCompanyLogo = async () => {
    try {
      const companyId = await AsyncStorage.getItem("companyId");
      if (!companyId) return;

      const { data } = await axios.get(`${BASE_URL}/api/company/${companyId}`);
      if (data?.c_logo) setCompanyLogo(`${BASE_URL}${data.c_logo.replace(/\\/g, "/")}`);
    } catch {}
  };

  const fetchJobs = async () => {
    setJobsLoading(true);
    try {
      const { data } = await axios.get(`${BASE_URL}/api/attendance/jobs`);
      setJobs(data.jobs || []);
    } catch {
      Alert.alert("Error", "Unable to load jobs");
    } finally {
      setJobsLoading(false);
    }
  };

  /* ===================== LOAD STUDENTS ===================== */

  const loadStudents = async () => {
    if (!selectedJobId) {
      Alert.alert("Select Job", "Please select a job first");
      return;
    }
    if (bulkLoading) return;

    setStudentsLoading(true);
    try {
      const { data } = await axios.get(
        `${BASE_URL}/api/attendance/internship/${selectedJobId}/joinedstudents`
      );

      const list = data?.Students || [];
      setStudents(list);
      setSelectedIds(new Set());
      setSelectionMode(false);

      // always refresh attendance for chosen date after load
      await fetchAttendanceForDate(attendanceDate);
    } catch {
      Alert.alert("Network Error", "Unable to load students");
      setStudents([]);
      setAttendanceMap({});
    } finally {
      setStudentsLoading(false);
    }
  };

  /* ===================== ATTENDANCE ===================== */

  const fetchAttendanceForDate = async (date) => {
    if (!selectedJobId) return;
    try {
      const d = date.toISOString().split("T")[0];
      const { data } = await axios.get(`${BASE_URL}/api/attendance/job/${selectedJobId}/date/${d}`);

      const map = {};
      (data.students || []).forEach((s) => (map[s.app_id] = s.status));
      setAttendanceMap(map);
    } catch {
      setAttendanceMap({});
    }
  };

  const refresh = async () => {
    if (!selectedJobId) {
      Alert.alert("Select Job", "Please select a job first");
      return;
    }
    if (bulkLoading) return;
    await fetchAttendanceForDate(attendanceDate);
  };

  const markAttendance = async (appId, status) => {
    if (markingIds[appId] || bulkLoading) return;

    const student = students.find((s) => s.app_id === appId);

    if (isWeekend(attendanceDate)) {
      Alert.alert("Day Off", "Attendance cannot be marked on weekends.");
      return;
    }

    if (student && isOutOfDuration(student, attendanceDate)) {
      Alert.alert("Duration Out", "Attendance cannot be marked outside internship duration.");
      return;
    }

    try {
      setMarkingIds((p) => ({ ...p, [appId]: true }));

      await axios.post(`${BASE_URL}/api/attendance/internship/${selectedJobId}/attendance`, {
        AppId: appId,
        AttendanceDate: attendanceDate,
        AttendanceStatus: status,
      });

      setAttendanceMap((p) => ({ ...p, [appId]: status }));
    } catch {
      Alert.alert("Error", "Unable to mark attendance");
    } finally {
      setMarkingIds((p) => ({ ...p, [appId]: false }));
    }
  };

  // ✅ BULK MARK: chunked + throttled to avoid “connection lost”
  const bulkMark = async (status) => {
    if (!selectedJobId) {
      Alert.alert("Select Job", "Please select a job first");
      return;
    }

    if (!selectionMode || selectedCount === 0) {
      Alert.alert("Select Students", "Please select at least one student.");
      return;
    }

    if (isWeekend(attendanceDate)) {
      Alert.alert("Day Off", "Attendance cannot be marked on weekends.");
      return;
    }

    const ids = Array.from(selectedIds);
    setBulkLoading(true);
    setBulkProgress({ done: 0, total: ids.length, status });

    try {
      // Filter out-of-duration upfront (so you don’t waste network calls)
      const validIds = [];
      let skipped = 0;

      for (const id of ids) {
        const student = students.find((s) => s.app_id === id);
        if (student && isOutOfDuration(student, attendanceDate)) {
          skipped++;
        } else {
          validIds.push(id);
        }
      }

      if (validIds.length === 0) {
        Alert.alert("Nothing to Mark", "All selected students are out of duration for this date.");
        return;
      }

      // Try bulk API (if exists). If not, fallback chunk loop.
      try {
        await axios.post(`${BASE_URL}/api/attendance/internship/${selectedJobId}/attendance/bulk`, {
          AttendanceDate: dateStr,
          AttendanceStatus: status,
          AppIds: validIds,
        });

        setAttendanceMap((prev) => {
          const next = { ...prev };
          validIds.forEach((id) => (next[id] = status));
          return next;
        });

        Alert.alert("Done", `Marked ${validIds.length} as ${status.toUpperCase()}.\nSkipped: ${skipped}`);
        return;
      } catch {
        // fallback below
      }

      // ✅ Fallback chunk loop
      const CHUNK = 25;           // adjust if needed
      const GAP_MS = 180;         // tiny delay between requests
      const CHUNK_GAP_MS = 450;   // delay between chunks

      let success = 0;
      let failed = 0;
      let done = 0;

      for (let i = 0; i < validIds.length; i += CHUNK) {
        const chunk = validIds.slice(i, i + CHUNK);

        // sequential inside chunk to reduce server pressure (less chance of disconnect)
        for (const appId of chunk) {
          try {
            await axios.post(`${BASE_URL}/api/attendance/internship/${selectedJobId}/attendance`, {
              AppId: appId,
              AttendanceDate: attendanceDate,
              AttendanceStatus: status,
            });
            success++;
            setAttendanceMap((p) => ({ ...p, [appId]: status }));
          } catch {
            failed++;
          } finally {
            done++;
            setBulkProgress({ done, total: validIds.length, status });
            await sleep(GAP_MS);
          }
        }

        await sleep(CHUNK_GAP_MS);
      }

      Alert.alert(
        "Bulk Result",
        `Status: ${status.toUpperCase()}\nSuccess: ${success}\nFailed: ${failed}\nSkipped(out of duration): ${skipped}`
      );
    } finally {
      setBulkLoading(false);
      setBulkProgress({ done: 0, total: 0, status: "" });
      clearSelection();
      setSelectionMode(false);
    }
  };

  /* ===================== UI ===================== */

  const renderStudent = ({ item }) => {
    const checked = selectedIds.has(item.app_id);
    const currentStatus = attendanceMap[item.app_id] || "";
    const outOfDuration = isOutOfDuration(item, attendanceDate);

    return (
      <View style={[styles.card, outOfDuration && styles.cardDisabled]}>
        <View style={styles.cardTopRow}>
          {selectionMode && (
            <TouchableOpacity
              onPress={() => toggleSelectOne(item.app_id)}
              style={styles.checkbox}
              disabled={bulkLoading}
            >
              <MaterialIcons
                name={checked ? "check-box" : "check-box-outline-blank"}
                size={24}
                color={checked ? "#1BA889" : "#999"}
              />
            </TouchableOpacity>
          )}

          <View style={{ flex: 1 }}>
            <Text style={styles.name}>
              {item.St_firstname} {item.St_lastname}
            </Text>
            <Text style={styles.info}>Email: {item.s_email}</Text>
            <Text style={styles.info}>Joining: {item.joining_date?.split("T")[0]}</Text>
            <Text style={styles.info}>Duration: {item.estimated_duration_weeks} weeks</Text>

            {outOfDuration && (
              <Text style={styles.warnSmall}>Out of duration for selected date</Text>
            )}
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {currentStatus ? currentStatus.toUpperCase() : "PENDING"}
            </Text>
          </View>
        </View>

        <View style={styles.attendanceButtons}>
          {["present", "absent", "leave"].map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.btn, { backgroundColor: getButtonColor(item.app_id, t) }]}
              onPress={() => markAttendance(item.app_id, t)}
              disabled={markingIds[item.app_id] || bulkLoading || outOfDuration}
            >
              {markingIds[item.app_id] ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>{t.toUpperCase()}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={26} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Manage Attendance</Text>

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={refresh}
            style={styles.iconBtn}
            disabled={!selectedJobId || safeDisableMainActions}
          >
            <MaterialIcons name="refresh" size={22} color={!selectedJobId ? "#aaa" : "#111"} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={toggleSelectMode}
            style={styles.iconBtn}
            disabled={safeDisableMainActions || students.length === 0}
          >
            <MaterialIcons
              name={selectionMode ? "close" : "checklist"}
              size={22}
              color={selectionMode ? "#C0392B" : students.length === 0 ? "#aaa" : "#111"}
            />
          </TouchableOpacity>

          {companyLogo && <Image source={{ uri: companyLogo }} style={styles.logo} />}
        </View>
      </View>

      {/* Date + Summary Banner */}
      <View style={styles.banner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>Selected Date</Text>
          <Text style={styles.bannerDate}>{dateStr}</Text>
        </View>

        <View style={styles.summaryPill}>
          <Text style={styles.summaryText}>Marked: {markedCount}</Text>
          <Text style={styles.summaryText}>Pending: {pendingCount}</Text>
        </View>
      </View>

      {/* Bulk progress */}
      {bulkLoading && (
        <View style={styles.progressBar}>
          <ActivityIndicator />
          <Text style={styles.progressText}>
            Marking {bulkProgress.done}/{bulkProgress.total} as {bulkProgress.status.toUpperCase()}
          </Text>
        </View>
      )}

      {/* Body */}
      <View style={styles.body}>
        {jobsLoading ? (
          <ActivityIndicator size="large" />
        ) : (
          <>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={selectedJobId}
                onValueChange={(v) => {
                  setSelectedJobId(v);
                  setStudents([]);
                  setAttendanceMap({});
                  setSelectionMode(false);
                  setSelectedIds(new Set());
                }}
              >
                <Picker.Item label="Select Job" value={null} />
                {jobs.map((j) => (
                  <Picker.Item key={j.jobintern_id} label={j.jobintern_title} value={j.jobintern_id} />
                ))}
              </Picker>
            </View>

            {/* Date row */}
            <View style={styles.dateRow}>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                style={styles.dateBtn}
                disabled={safeDisableMainActions}
              >
                <MaterialIcons name="event" size={18} color="#111" />
                <Text style={styles.dateText}>{dateStr}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.loadBtn, safeDisableMainActions && { backgroundColor: "#cfcfcf" }]}
                onPress={loadStudents}
                disabled={safeDisableMainActions}
              >
                {studentsLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loadBtnText}>Load Students</Text>}
              </TouchableOpacity>
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={attendanceDate}
                mode="date"
                onChange={async (e, d) => {
                  setShowDatePicker(false);
                  if (d) {
                    setAttendanceDate(d);
                    // if students already loaded, refresh attendance for new date
                    if (selectedJobId && students.length > 0) await fetchAttendanceForDate(d);
                    // clear selection on date change
                    setSelectedIds(new Set());
                    setSelectionMode(false);
                  }
                }}
              />
            )}

            {/* Weekend warning */}
            {isWeekend(attendanceDate) && (
              <Text style={styles.weekendNote}>
                Weekend selected. Attendance marking is disabled for this date.
              </Text>
            )}

            {/* Bulk Bar */}
            {selectionMode && students.length > 0 && (
              <View style={styles.bulkBar}>
                <View style={styles.bulkLeft}>
                  <Text style={styles.bulkTitle}>Selected: {selectedCount}</Text>

                  <TouchableOpacity onPress={selectAll} style={styles.bulkChip} disabled={bulkLoading}>
                    <MaterialIcons name="select-all" size={16} color="#111" />
                    <Text style={styles.bulkChipText}>Select All</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={clearSelection} style={styles.bulkChip} disabled={bulkLoading}>
                    <MaterialIcons name="backspace" size={16} color="#111" />
                    <Text style={styles.bulkChipText}>Clear</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.bulkRight}>
                  <TouchableOpacity
                    style={[styles.bulkAction, { backgroundColor: "#1BA889" }]}
                    onPress={() => bulkMark("present")}
                    disabled={bulkLoading || isWeekend(attendanceDate)}
                  >
                    <Text style={styles.bulkActionText}>Present</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.bulkAction, { backgroundColor: "#C0392B" }]}
                    onPress={() => bulkMark("absent")}
                    disabled={bulkLoading || isWeekend(attendanceDate)}
                  >
                    <Text style={styles.bulkActionText}>Absent</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.bulkAction, { backgroundColor: "#F39C12" }]}
                    onPress={() => bulkMark("leave")}
                    disabled={bulkLoading || isWeekend(attendanceDate)}
                  >
                    <Text style={styles.bulkActionText}>Leave</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* List */}
            {studentsLoading ? (
              <ActivityIndicator />
            ) : (
              <FlatList
                data={students}
                keyExtractor={(i) => i.app_id.toString()}
                renderItem={renderStudent}
                contentContainerStyle={{ paddingBottom: 30 }}
                ListEmptyComponent={
                  <View style={styles.empty}>
                    <Text style={styles.emptyText}>
                      No students loaded. Select a job and tap "Load Students".
                    </Text>
                  </View>
                }
              />
            )}
          </>
        )}
      </View>
    </View>
  );
};

export default AttendanceScreen;

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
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
  emptyText: { color: "#777", fontWeight: "700", textAlign: "center" },
});
