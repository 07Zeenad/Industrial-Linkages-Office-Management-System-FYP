import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  TextInput,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import BASE_URL from "../../components/Config";

const InternshipApplicantsScreen = ({ route, navigation }) => {
  const { internshipId, internshipTitle, initialTab } = route.params;

  const [tab, setTab] = useState(initialTab || "applied"); // applied | joined
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetchList();
  }, [tab]);

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/AD/internship/${internshipId}/applications?filter=${tab}`);
      const json = await res.json();
      if (!res.ok || !json?.success) {
        Alert.alert("Error", "Failed to load students list.");
        setStudents([]);
      } else {
        setStudents(json.students || []);
      }
    } catch {
      Alert.alert("Error", "Network error.");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return "N/A";
    try { return new Date(d).toISOString().split("T")[0]; } catch { return "N/A"; }
  };

  const statusLabel = (s) => {
    if (!s) return "-";
    const v = String(s).toLowerCase();
    if (v === "not_completed") return "Not Completed";
    return v.charAt(0).toUpperCase() + v.slice(1);
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return students;
    return students.filter((x) =>
      (x.reg_no || "").toLowerCase().includes(query) ||
      (x.student_name || "").toLowerCase().includes(query)
    );
  }, [students, q]);

  const renderItem = ({ item }) => {
    const completion = (item.completion_status || "").toLowerCase();
    const completionColor =
      completion === "completed" ? "#1BA889" :
      completion === "not_completed" ? "#C0392B" : "#111";

    return (
      <View style={styles.card}>
        <View style={styles.rowTop}>
          <Text style={styles.name}>{item.student_name}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{(tab === "joined" ? "JOINED" : "APPLIED")}</Text>
          </View>
        </View>

        <Text style={styles.meta}>RegNo: <Text style={styles.bold}>{item.reg_no}</Text></Text>
        <Text style={styles.meta}>Email: <Text style={styles.bold}>{item.email || "-"}</Text></Text>

        <View style={styles.grid}>
          <View style={styles.box}>
            <Text style={styles.boxLabel}>Apply Date</Text>
            <Text style={styles.boxValue}>{formatDate(item.apply_date)}</Text>
          </View>

          <View style={styles.box}>
            <Text style={styles.boxLabel}>Joining Status</Text>
            <Text style={styles.boxValue}>{statusLabel(item.joining_status)}</Text>
          </View>

          <View style={styles.box}>
            <Text style={styles.boxLabel}>Completion</Text>
            <Text style={[styles.boxValue, { color: completionColor }]}>{statusLabel(item.completion_status)}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{internshipTitle || "Internship Students"}</Text>
        <TouchableOpacity onPress={fetchList} style={styles.iconBtn}>
          <Ionicons name="refresh" size={22} color="#111" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {[
          { k: "applied", t: "Applied" },
          { k: "joined", t: "Joined" },
        ].map((x) => {
          const on = tab === x.k;
          return (
            <TouchableOpacity key={x.k} style={[styles.tab, on && styles.tabOn]} onPress={() => setTab(x.k)}>
              <Text style={[styles.tabText, on && styles.tabTextOn]}>{x.t}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color="#666" />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search by RegNo or name..."
          style={styles.search}
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1BA889" />
          <Text style={{ marginTop: 10, color: "#666" }}>Loading...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(x) => String(x.app_id)}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 14, paddingBottom: 30 }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: "#777", fontWeight: "700" }}>No students found.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

export default InternshipApplicantsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
    gap: 10,
  },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 16, fontWeight: "900", color: "#111" },
  iconBtn: { padding: 6, borderRadius: 10, backgroundColor: "#F4F6F8" },

  tabs: { flexDirection: "row", gap: 10, padding: 14, paddingBottom: 6 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "#F4F6F8", alignItems: "center" },
  tabOn: { backgroundColor: "#1BA889" },
  tabText: { fontWeight: "900", color: "#111" },
  tabTextOn: { color: "#fff" },

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 14,
    marginTop: 8,
    marginBottom: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 12,
    backgroundColor: "#fff",
  },
  search: { flex: 1, fontWeight: "800", color: "#111" },

  card: {
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  rowTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  name: { flex: 1, fontWeight: "900", color: "#111", fontSize: 14 },

  badge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    backgroundColor: "#F4F6F8",
  },
  badgeText: { fontWeight: "900", fontSize: 11, color: "#111" },

  meta: { marginTop: 6, color: "#666", fontWeight: "700", fontSize: 12 },
  bold: { color: "#111", fontWeight: "900" },

  grid: { flexDirection: "row", gap: 10, marginTop: 12, flexWrap: "wrap" },
  box: { flex: 1, minWidth: "30%", borderWidth: 1, borderColor: "#E9EEF2", borderRadius: 12, padding: 10, backgroundColor: "#F4F6F8" },
  boxLabel: { color: "#666", fontWeight: "800", fontSize: 11 },
  boxValue: { color: "#111", fontWeight: "900", marginTop: 6, fontSize: 12 },
});
