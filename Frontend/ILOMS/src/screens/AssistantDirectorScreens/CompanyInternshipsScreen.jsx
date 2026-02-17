import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import BASE_URL from "../../components/Config";

const CompanyInternshipsScreen = ({ route, navigation }) => {
  const { companyId, companyName } = route.params;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const [filter, setFilter] = useState("all"); // all | active | closed
  const [months, setMonths] = useState(3);

  useEffect(() => {
    fetchData();
  }, [months]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${BASE_URL}/api/AD/company/${companyId}/internships?months=${months}`
      );
      const json = await res.json();
      if (!res.ok || !json?.success) {
        Alert.alert("Error", "Failed to load internships.");
        setData(null);
      } else {
        setData(json);
      }
    } catch (e) {
      Alert.alert("Error", "Network error.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return "N/A";
    try {
      return new Date(d).toISOString().split("T")[0];
    } catch {
      return "N/A";
    }
  };

  const isActiveByDeadline = (deadline) => {
    if (!deadline) return true;
    try {
      return new Date(deadline) >= new Date();
    } catch {
      return true;
    }
  };

  const internships = useMemo(() => {
    const list = data?.internships || [];
    if (filter === "all") return list;

    if (filter === "active") {
      return list.filter((i) => isActiveByDeadline(i.deadline));
    }
    if (filter === "closed") {
      return list.filter((i) => !isActiveByDeadline(i.deadline));
    }
    return list;
  }, [data, filter]);

  const openApplicants = (internship, tab) => {
    navigation.navigate("InternshipApplicantsScreen", {
      internshipId: internship.jobintern_id,
      internshipTitle: internship.jobintern_title,
      initialTab: tab, // "joined" | "applied"
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#111" />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {companyName}
        </Text>

        <TouchableOpacity onPress={fetchData} style={styles.iconBtn}>
          <Ionicons name="refresh" size={22} color="#111" />
        </TouchableOpacity>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <View style={styles.tabs}>
          {[
            { k: "all", t: "All" },
            { k: "active", t: "Active" },
            { k: "closed", t: "Closed" },
          ].map((x) => {
            const on = filter === x.k;
            return (
              <TouchableOpacity
                key={x.k}
                style={[styles.tab, on && styles.tabOn]}
                onPress={() => setFilter(x.k)}
              >
                <Text style={[styles.tabText, on && styles.tabTextOn]}>
                  {x.t}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.monthsRow}>
          <Text style={styles.smallLabel}>Report:</Text>
          {[1, 2, 3].map((m) => {
            const on = months === m;
            return (
              <TouchableOpacity
                key={m}
                style={[styles.pill, on && styles.pillOn]}
                onPress={() => setMonths(m)}
              >
                <Text style={[styles.pillText, on && styles.pillTextOn]}>
                  {m} month
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1BA889" />
          <Text style={{ marginTop: 10, color: "#666" }}>
            Loading internships...
          </Text>
        </View>
      ) : !data ? (
        <View style={styles.center}>
          <Text style={{ color: "#777" }}>No data.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 30 }}>
          {/* Monthly Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Monthly Posting (last {months} months)
            </Text>

            {data.monthly_posting?.length ? (
              data.monthly_posting.map((m, idx) => (
                <Text key={idx} style={styles.line}>
                  {m.year}-{String(m.month).padStart(2, "0")}: {m.posts} posts
                </Text>
              ))
            ) : (
              <Text style={styles.muted}>No postings in selected months.</Text>
            )}
          </View>

          {/* Internships */}
          {internships.map((i) => {
            const active = isActiveByDeadline(i.deadline);
            return (
              <View key={i.jobintern_id} style={styles.card}>
                <View style={styles.rowTop}>
                  <Text style={styles.title}>{i.jobintern_title}</Text>
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>
                      {active ? "ACTIVE" : "CLOSED"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.meta}>
                  Post Date: {formatDate(i.post_date)} | Deadline:{" "}
                  {formatDate(i.deadline)}
                </Text>

                {/* Row 1: Slots / Joined / Remaining */}
                <View style={styles.metrics}>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Total Slots</Text>
                    <Text style={styles.metricValue}>{i.total_slots}</Text>
                  </View>

                  {/* ✅ CLICKABLE JOINED */}
                  <TouchableOpacity
                    style={styles.metricBox}
                    onPress={() => openApplicants(i, "joined")}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.metricLabel}>Joined</Text>
                    <Text style={[styles.metricValue, { color: "#1BA889" }]}>
                      {i.joined_count}
                    </Text>
                    <Text style={styles.tapHint}>Tap to view</Text>
                  </TouchableOpacity>

                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Remaining</Text>
                    <Text style={[styles.metricValue, { color: "#C0392B" }]}>
                      {i.remaining_slots}
                    </Text>
                  </View>
                </View>

                {/* Row 2: Applied / Approval / Status */}
                <View style={styles.metrics}>
                  {/* ✅ CLICKABLE APPLIED */}
                  <TouchableOpacity
                    style={styles.metricBox}
                    onPress={() => openApplicants(i, "applied")}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.metricLabel}>Applied</Text>
                    <Text style={styles.metricValue}>{i.applied_count}</Text>
                    <Text style={styles.tapHint}>Tap to view</Text>
                  </TouchableOpacity>

                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Approval</Text>
                    <Text style={styles.metricValue}>
                      {i.approval_status || "-"}
                    </Text>
                  </View>

                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Status</Text>
                    <Text style={styles.metricValue}>{i.status || "-"}</Text>
                  </View>
                </View>

                {/* Tech Slots */}
                <View style={styles.techBox}>
                  <Text style={styles.cardTitle}>Tech Slots</Text>
                  {i.tech_slots?.length ? (
                    i.tech_slots.map((t, idx) => (
                      <Text key={idx} style={styles.line}>
                        {t.tech || "N/A"}: {t.slots}
                      </Text>
                    ))
                  ) : (
                    <Text style={styles.muted}>No tech slots found.</Text>
                  )}
                </View>
              </View>
            );
          })}

          {internships.length === 0 && (
            <View style={styles.center}>
              <Text style={{ color: "#777" }}>
                No internships in this filter.
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

export default CompanyInternshipsScreen;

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
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "900",
    color: "#111",
  },
  iconBtn: { padding: 6, borderRadius: 10, backgroundColor: "#F4F6F8" },

  controls: { paddingHorizontal: 14, paddingTop: 10 },
  tabs: { flexDirection: "row", gap: 10 },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#F4F6F8",
    alignItems: "center",
  },
  tabOn: { backgroundColor: "#1BA889" },
  tabText: { fontWeight: "900", color: "#111" },
  tabTextOn: { color: "#fff" },

  monthsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
    flexWrap: "wrap",
  },
  smallLabel: { color: "#666", fontWeight: "800" },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    backgroundColor: "#fff",
  },
  pillOn: { backgroundColor: "#111", borderColor: "#111" },
  pillText: { fontWeight: "900", fontSize: 12, color: "#111" },
  pillTextOn: { color: "#fff" },

  card: {
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  cardTitle: { fontWeight: "900", color: "#111", marginBottom: 8 },

  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  title: { flex: 1, fontWeight: "900", color: "#111", fontSize: 14 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    backgroundColor: "#F4F6F8",
  },
  chipText: { fontWeight: "900", fontSize: 11, color: "#111" },

  meta: { marginTop: 6, color: "#666", fontWeight: "700", fontSize: 12 },

  metrics: { flexDirection: "row", gap: 10, marginTop: 12 },
  metricBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 12,
    padding: 10,
    backgroundColor: "#F4F6F8",
  },
  metricLabel: { color: "#666", fontWeight: "800", fontSize: 11 },
  metricValue: { color: "#111", fontWeight: "900", marginTop: 6, fontSize: 12 },

  tapHint: { marginTop: 6, fontSize: 10, fontWeight: "900", color: "#777" },

  techBox: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 12,
    padding: 12,
  },
  line: { fontWeight: "800", color: "#333", marginTop: 6, fontSize: 12 },
  muted: { color: "#777", fontWeight: "700", fontSize: 12 },
});
