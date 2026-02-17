// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   Alert,
//   ScrollView,
// } from "react-native";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import BASE_URL from "../../components/Config";

// const BulkInterviewScreen = ({ route, navigation }) => {
//   const { internshipId } = route.params;
//   const [venue, setVenue] = useState("");
//   const [date, setDate] = useState(new Date());
//   const [startTime, setStartTime] = useState(new Date());
//   const [interval, setInterval] = useState("");
//   const [shortlist, setShortlist] = useState("");
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [showTimePicker, setShowTimePicker] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const handleSchedule = async () => {
//   if (!venue.trim()) return Alert.alert("Missing Info", "Please enter venue.");

//   try {
//     setLoading(true);
//     const companyId = await AsyncStorage.getItem("companyId");

//     // ✅ Format date and time manually (local, not UTC)
//     const formattedDate = date.toISOString().split("T")[0]; // e.g. "2026-01-01"
//     const hours = String(startTime.getHours()).padStart(2, "0");
//     const minutes = String(startTime.getMinutes()).padStart(2, "0");
//     const seconds = "00";
//     const formattedTime = `${hours}:${minutes}:${seconds}`; // e.g. "14:15:00"

//     const payload = {
//       JobInternshipId: parseInt(internshipId),
//       CompanyId: parseInt(companyId),
//       Date: formattedDate,
//       StartTime: formattedTime,
//       Venue: venue,
//       ShortlistCount: shortlist ? parseInt(shortlist) : 0,
//       IntervalMinutes: interval ? parseInt(interval) : 0,
//     };

//     console.log("📤 Sending payload:", payload);

//     const res = await fetch(`${BASE_URL}/api/company/schedule/interview/bulk`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });

//     const data = await res.text();
//     setLoading(false);

//     if (res.ok) {
//       Alert.alert("✅ Success", data, [
//         { text: "OK", onPress: () => navigation.goBack() },
//       ]);
//     } else {
//       Alert.alert("❌ Error", data || "Something went wrong.");
//     }
//   } catch (error) {
//     setLoading(false);
//     console.log("❌ Schedule Error:", error);
//     Alert.alert("Error", "Failed to schedule interviews.");
//   }
// };

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       {/* Header with Back */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#000" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Bulk Interview Setup</Text>
//         <View style={{ width: 26 }} />
//       </View>

//       <Text style={styles.label}>Venue *</Text>
//       <TextInput
//         style={styles.input}
//         placeholder="e.g. HR Office or Zoom Link"
//         value={venue}
//         onChangeText={setVenue}
//         placeholderTextColor='black'
//       />

//       <Text style={styles.label}>Date *</Text>
//       <TouchableOpacity
//         style={styles.input}
//         onPress={() => setShowDatePicker(true)}
//       >
//         <Text>{date.toDateString()}</Text>
//       </TouchableOpacity>

//       {showDatePicker && (
//         <DateTimePicker
//           value={date}
//           mode="date"
//           display="default"
//           onChange={(e, selected) => {
//             setShowDatePicker(false);
//             if (selected) setDate(selected);
//           }}
//         />
//       )}

//       <Text style={styles.label}>Start Time *</Text>
//       <TouchableOpacity
//         style={styles.input}
//         onPress={() => setShowTimePicker(true)}
//       >
//         <Text>
//           {startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
//         </Text>
//       </TouchableOpacity>

//       {showTimePicker && (
//         <DateTimePicker
//           value={startTime}
//           mode="time"
//           display="default"
//           onChange={(e, selected) => {
//             setShowTimePicker(false);
//             if (selected) setStartTime(selected);
//           }}
//         />
//       )}

//       <Text style={styles.label}>Shortlist Count (optional)</Text>
//       <TextInput
//         style={styles.input}
//         placeholder="e.g. 30"
//         keyboardType="numeric"
//         value={shortlist}
//         onChangeText={setShortlist}
//          placeholderTextColor='black'
//       />

//       <Text style={styles.label}>Interval Minutes (optional)</Text>
//       <TextInput
//         style={styles.input}
//         placeholder="e.g. 15"
//         keyboardType="numeric"
//         value={interval}
//         onChangeText={setInterval}
//          placeholderTextColor='black'
//       />

//       <TouchableOpacity
//         style={[styles.btn, loading && { backgroundColor: "#aaa" }]}
//         onPress={handleSchedule}
//         disabled={loading}
//       >
//         <Text style={styles.btnText}>
//           {loading ? "Scheduling..." : "Confirm & Schedule"}
//         </Text>
//       </TouchableOpacity>
//     </ScrollView>
//   );
// };

// export default BulkInterviewScreen;

// const styles = StyleSheet.create({
//   container: { padding: 20, backgroundColor: "#fff" },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 15,
//   },
//   headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
//   label: { marginTop: 12, fontSize: 14, color: "#333" },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 10,
//     padding: 10,
//     marginTop: 6,
//   },
//   btn: {
//     backgroundColor: "#4AE9C8",
//     borderRadius: 10,
//     marginTop: 25,
//     paddingVertical: 12,
//   },
//   btnText: {
//     textAlign: "center",
//     color: "#fff",
//     fontWeight: "bold",
//     fontSize: 16,
//   },
// });
import React, { useMemo, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/MaterialIcons";
import BASE_URL from "../../components/Config";

const clampInt = (val, min, max, fallback) => {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

const BulkInterviewScreen = ({ route, navigation }) => {
  const { internshipId, selectedRegNos = [], onScheduled } = route.params || {};
  const selectedCount = Array.isArray(selectedRegNos) ? selectedRegNos.length : 0;

  const [venue, setVenue] = useState("");
  const [date, setDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date());

  const [interval, setInterval] = useState("15");
  const [shortlist, setShortlist] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const [allApplicants, setAllApplicants] = useState([]); // all applicants for this internship
  const [filteredApplicants, setFilteredApplicants] = useState([]); // filtered out scheduled

  const formattedDateLabel = useMemo(() => date.toDateString(), [date]);
  const formattedTimeLabel = useMemo(
    () => startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    [startTime]
  );

  // Fetch applicants to filter out already scheduled
  useEffect(() => {
    const fetchApplicants = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/company/internship/applicants/${internshipId}`);
        const data = await res.json();

        if (Array.isArray(data)) {
          // Remove students already in selectedRegNos to avoid duplicates
          const filtered = data.filter(a => !selectedRegNos.includes(a.Reg_No));
          setAllApplicants(data);
          setFilteredApplicants(filtered);
        }
      } catch (err) {
        console.log("Error fetching applicants:", err);
      }
    };
    fetchApplicants();
  }, [internshipId, selectedRegNos]);

  const handleSchedule = async () => {
    if (!venue.trim()) return Alert.alert("Missing Info", "Please enter venue.");

    try {
      setLoading(true);
      const companyId = await AsyncStorage.getItem("companyId");
      if (!companyId) {
        setLoading(false);
        return Alert.alert("Error", "CompanyId not found. Please login again.");
      }

      const formattedDate = date.toISOString().split("T")[0];
      const hours = String(startTime.getHours()).padStart(2, "0");
      const minutes = String(startTime.getMinutes()).padStart(2, "0");
      const formattedTime = `${hours}:${minutes}:00`;

      const intervalVal = clampInt(interval, 5, 30, 15);
      const shortlistVal = shortlist ? clampInt(shortlist, 1, 5000, 0) : 0;

      const payload = {
        JobInternshipId: parseInt(internshipId, 10),
        CompanyId: parseInt(companyId, 10),
        Date: formattedDate,
        StartTime: formattedTime,
        Venue: venue.trim(),
        ShortlistCount: shortlistVal,
        IntervalMinutes: intervalVal,
        SelectedRegNos: selectedRegNos.length > 0 ? selectedRegNos : null,
      };

      console.log("📤 Payload:", payload);

      const res = await fetch(`${BASE_URL}/api/company/schedule/interview/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get("content-type") || "";
      let serverMsg = "";
      let jsonData = null;

      if (contentType.includes("application/json")) {
        jsonData = await res.json();
        serverMsg = jsonData?.message || jsonData?.Message || JSON.stringify(jsonData);
      } else {
        serverMsg = await res.text();
      }

      setLoading(false);

      if (!res.ok) {
        return Alert.alert("❌ Error", serverMsg || "Something went wrong.");
      }

      let extra = "";
      if (jsonData?.scheduled && Array.isArray(jsonData.scheduled)) {
        extra = `\n\nScheduled: ${jsonData.scheduled.length}\nSkipped: ${
          Array.isArray(jsonData.skipped) ? jsonData.skipped.length : 0
        }\nInterval: ${jsonData.intervalMinutes || intervalVal} min`;
      }

      Alert.alert("✅ Success", (serverMsg || "Scheduled successfully") + extra, [
        {
          text: "OK",
          onPress: () => {
            // Call callback to update previous screen
            if (typeof onScheduled === "function") {
              const scheduledNos = selectedRegNos.length > 0 ? selectedRegNos : filteredApplicants.map(a => a.Reg_No);
              onScheduled(scheduledNos);
            }
            navigation.goBack();
          },
        },
      ]);
    } catch (error) {
      console.log("❌ Schedule Error:", error);
      setLoading(false);
      Alert.alert("Error", error?.message || "Failed to schedule interviews.");
    }
  };

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.goBack()} activeOpacity={0.85}>
          <Icon name="arrow-back" size={22} color="#F2F2F2" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Bulk Interview Setup</Text>

        <View style={styles.headerRight}>
          {selectedRegNos.length > 0 ? (
            <View style={styles.badge}>
              <Icon name="check" size={16} color="#111" />
              <Text style={styles.badgeText}>{selectedRegNos.length}</Text>
            </View>
          ) : (
            <View style={{ width: 38 }} />
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Info Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Details</Text>
          <Text style={styles.cardHint}>
            Interval is interview time per student (min 5, max 30). Default is 15.
          </Text>

          {selectedRegNos.length > 0 && (
            <View style={styles.notice}>
              <Icon name="groups" size={18} color="#0F5132" />
              <Text style={styles.noticeText}>
                Scheduling for selected students: {selectedRegNos.length}
              </Text>
            </View>
          )}

          <Text style={styles.label}>Venue *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. HR Office or Zoom Link"
            value={venue}
            onChangeText={setVenue}
            placeholderTextColor="#777"
          />

          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowDatePicker(true)} activeOpacity={0.85}>
            <Icon name="event" size={20} color="#333" />
            <Text style={styles.pickerText}>{formattedDateLabel}</Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={(e, selected) => {
                setShowDatePicker(false);
                if (selected) setDate(selected);
              }}
            />
          )}

          <Text style={styles.label}>Start Time *</Text>
          <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowTimePicker(true)} activeOpacity={0.85}>
            <Icon name="schedule" size={20} color="#333" />
            <Text style={styles.pickerText}>{formattedTimeLabel}</Text>
          </TouchableOpacity>

          {showTimePicker && (
            <DateTimePicker
              value={startTime}
              mode="time"
              display="default"
              onChange={(e, selected) => {
                setShowTimePicker(false);
                if (selected) setStartTime(selected);
              }}
            />
          )}

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.label}>Shortlist Count (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 30"
                keyboardType="numeric"
                value={shortlist}
                onChangeText={setShortlist}
                placeholderTextColor="#777"
              />
            </View>

            <View style={styles.col}>
              <Text style={styles.label}>Interval Minutes</Text>
              <TextInput
                style={styles.input}
                placeholder="5 - 30"
                keyboardType="numeric"
                value={interval}
                onChangeText={setInterval}
                placeholderTextColor="#777"
              />
              <Text style={styles.miniHint}>Min 5, Max 30</Text>
            </View>
          </View>
        </View>

        {/* Button */}
        <TouchableOpacity
          style={[styles.btn, loading && { opacity: 0.7 }]}
          onPress={handleSchedule}
          disabled={loading}
          activeOpacity={0.9}
        >
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.btnText}>Scheduling...</Text>
            </View>
          ) : (
            <Text style={styles.btnText}>Confirm & Schedule</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
};

export default BulkInterviewScreen;

// Styles remain same as your previous code
const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#F4F4F4" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A3A3A",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2F2F2F",
  },
  headerBtn: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#4A4A4A" },
  headerTitle: { flex: 1, textAlign: "center", color: "#F2F2F2", fontSize: 16, fontWeight: "800", letterSpacing: 0.2 },
  headerRight: { width: 60, alignItems: "flex-end" },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#E6E6E6", paddingHorizontal: 10, paddingVertical: 8, borderRadius: 14, borderWidth: 1, borderColor: "#D6D6D6" },
  badgeText: { fontWeight: "900", color: "#111" },
  container: { padding: 14 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#ECECEC", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: "900", color: "#111" },
  cardHint: { marginTop: 6, color: "#666", fontSize: 12, fontWeight: "600" },
  notice: { marginTop: 12, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#F6FFFB", borderWidth: 1, borderColor: "#CDEFE3", paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14 },
  noticeText: { color: "#0F5132", fontWeight: "800" },
  label: { marginTop: 14, fontSize: 12, color: "#555", fontWeight: "800" },
  input: { borderWidth: 1, borderColor: "#E3E3E3", borderRadius: 12, paddingHorizontal: 12, paddingVertical: Platform.OS === "ios" ? 12 : 10, marginTop: 8, backgroundColor: "#FAFAFA", color: "#111" },
  pickerBtn: { marginTop: 8, borderWidth: 1, borderColor: "#E3E3E3", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: "#FAFAFA", flexDirection: "row", alignItems: "center", gap: 10 },
  pickerText: { color: "#111", fontWeight: "700" },
  row2: { flexDirection: "row", gap: 10, marginTop: 2 },
  col: { flex: 1 },
  miniHint: { marginTop: 6, fontSize: 11, color: "#777", fontWeight: "600" },
  btn: { marginTop: 14, backgroundColor: "#2F2F2F", borderRadius: 16, paddingVertical: 14, alignItems: "center", borderWidth: 1, borderColor: "#222" },
  btnText: { color: "#fff", fontWeight: "900", fontSize: 15, letterSpacing: 0.2 },
  loadingRow: { flexDirection: "row", alignItems: "center", gap: 10 },
});
