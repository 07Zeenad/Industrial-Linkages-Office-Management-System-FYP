import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  Image,
  ActivityIndicator,
  Alert,
  LayoutAnimation,
  UIManager,
  Platform,
  Modal,
  TextInput,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import BASE_URL from "../../components/Config";
import AsyncStorage from "@react-native-async-storage/async-storage";


if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PendingInternshipsScreen = () => {
    const [adId, setAdId] = useState(null);
  const navigation = useNavigation();
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);

  // 🔹 Fetch pending internships
  const fetchPendingInternships = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/AD/pending-internships`);
      const data = await response.json();
      if (Array.isArray(data)) setPendingList(data);
      else setPendingList([]);
    } catch (error) {
      console.log("Error fetching pending internships:", error);
      Alert.alert("Error", "Failed to load pending internships.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const loadAdId = async () => {
    try {
      const storedId = await AsyncStorage.getItem("adId"); // 🧩 Adjust key name as per your login storage
      if (storedId) setAdId(parseInt(storedId));
    } catch (error) {
      console.log("Error loading ad_id:", error);
    }
  };
  loadAdId();
  fetchPendingInternships();
}, []);
  // 🔹 Expand / collapse card
  const toggleExpand = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // 🔹 Approve internship
const handleApprove = async (id) => {
  if (!adId) {
    Alert.alert("Error", "Assistant Director ID not found.");
    return;
  }

  try {
    const response = await fetch(`${BASE_URL}/api/AD/approve/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ad_id: adId }), // ✅ fixed key name
    });

    const result = await response.json();
    Alert.alert("✅ Success", result.message || "Internship approved!");
    setPendingList((prev) =>
      prev.map((item) =>
        item.jobintern_id === id
          ? { ...item, approval_status: "Approved" }
          : item
      )
    );
  } catch (err) {
    console.error(err);
    Alert.alert("Error", "Failed to approve internship.");
  }
};


  // 🔹 Reject internship modal
  const openRejectModal = (id) => {
    setSelectedId(id);
    setRejectReason("");
    setShowRejectModal(true);
  };

  // 🔹 Confirm reject
  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      Alert.alert("Reason required", "Please enter a rejection reason.");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/AD/reject/${selectedId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rejection_reason: rejectReason }),
      });
      const result = await response.json();
      Alert.alert("❌ Rejected", result.message || "Internship rejected!");
      setPendingList((prev) =>
        prev.map((item) =>
          item.jobintern_id === selectedId
            ? { ...item, approval_status: "Rejected" }
            : item
        )
      );
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to reject internship.");
    } finally {
      setShowRejectModal(false);
    }
  };

  const renderCard = ({ item }) => {
    const isExpanded = expandedIds.includes(item.jobintern_id);
    const status = item.approval_status || "Pending";

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          {item.CompanyLogo ? (
            <Image
              source={{ uri: `${BASE_URL}${item.CompanyLogo}` }}
              style={styles.logo}
            />
          ) : (
            <View style={styles.logoPlaceholder}>
              <Icon name="business" size={28} color="#999" />
            </View>
          )}

          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.title}>{item.jobintern_title}</Text>
            <Text style={styles.company}>{item.CompanyName}</Text>
            <Text style={styles.deadline}>
              🗓 Deadline: {item.deadline?.split("T")[0] || "N/A"}
            </Text>
          </View>

          <TouchableOpacity onPress={() => toggleExpand(item.jobintern_id)}>
            <Icon
              name={isExpanded ? "expand-less" : "expand-more"}
              size={28}
              color="#007bff"
            />
          </TouchableOpacity>
        </View>

        {isExpanded && (
          <View style={styles.expandBox}>
            <Text style={styles.info}>
              📍 {item.job_location} | 💼 {item.job_type}
            </Text>
            <Text style={styles.info}>
              🎓 CGPA: {item.min_cgpa} | Semester: {item.Required_Semester}
            </Text>
            <Text style={styles.info}>
              🕒 Duration: {item.estimated_duration_weeks} weeks
            </Text>
            {item.job_description && (
              <Text style={styles.desc}>{item.job_description}</Text>
            )}

            {item.Skills?.length > 0 && (
              <View style={styles.sectionBox}>
                <Text style={styles.sectionTitle}>Required Skills:</Text>
                {item.Skills.map((s, i) => (
                  <Text key={i} style={styles.skillItem}>
                    🔹 {s.skill_name} ({s.language_or_framework}) — {s.required_count}
                  </Text>
                ))}
              </View>
            )}

            {item.CourseRequirements?.length > 0 && (
              <View style={styles.sectionBox}>
                <Text style={styles.sectionTitle}>Course Requirements:</Text>
                {item.CourseRequirements.map((c, i) => (
                  <Text key={i} style={styles.skillItem}>
                    📘 {c.Course_No} - {c.Course_Desc} (Grade: {c.Required_Grade})
                  </Text>
                ))}
              </View>
            )}

            {status === "Pending" ? (
              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: "#4AE9C8" }]}
                  onPress={() => handleApprove(item.jobintern_id)}
                >
                  <Icon name="check-circle" size={20} color="#fff" />
                  <Text style={styles.btnText}>Approve</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: "#FF6B6B" }]}
                  onPress={() => openRejectModal(item.jobintern_id)}
                >
                  <Icon name="cancel" size={20} color="#fff" />
                  <Text style={styles.btnText}>Reject</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View
                style={[
                  styles.statusBox,
                  {
                    backgroundColor:
                      status === "Approved" ? "#C8F7C5" : "#FADBD8",
                  },
                ]}
              >
                <Text
                  style={{
                    color: status === "Approved" ? "#2ECC71" : "#E74C3C",
                    fontWeight: "bold",
                  }}
                >
                  {status}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={22} color="#007bff" />
        </TouchableOpacity>
        <Text style={styles.titleHeader}>Pending Approvals</Text>
        <View style={{ width: 35 }} />
      </View>

      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 50 }} />
        ) : pendingList.length === 0 ? (
          <Text style={styles.emptyText}>No pending internships found.</Text>
        ) : (
          <FlatList
            data={pendingList}
            keyExtractor={(item) => item.jobintern_id.toString()}
            renderItem={renderCard}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}
      </View>

      {/* 🔹 Reject Modal */}
      <Modal
        visible={showRejectModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowRejectModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Reject Internship</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter rejection reason"
              multiline
              value={rejectReason}
              onChangeText={setRejectReason}
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#ccc" }]}
                onPress={() => setShowRejectModal(false)}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#FF6B6B" }]}
                onPress={confirmReject}
              >
                <Text style={styles.modalBtnText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default PendingInternshipsScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    backgroundColor: "#f9f9f9",
  },
  backButton: {
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: "#E8F0FE",
    justifyContent: "center",
    alignItems: "center",
  },
  titleHeader: { fontSize: 18, fontWeight: "bold", color: "#007bff" },
  content: { flex: 1, padding: 10 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#eee",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: { width: 60, height: 60, borderRadius: 10 },
  logoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  title: { fontSize: 15, fontWeight: "bold", color: "#333" },
  company: { fontSize: 13, color: "#007bff" },
  deadline: { fontSize: 12, color: "#777" },
  expandBox: { marginTop: 10, borderTopWidth: 1, borderTopColor: "#eee", paddingTop: 8 },
  desc: { fontSize: 13, color: "#555", marginVertical: 6 },
  info: { fontSize: 12, color: "#777" },
  sectionBox: {
    backgroundColor: "#F5F9FF",
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  sectionTitle: { fontWeight: "bold", color: "#007bff", marginBottom: 4 },
  skillItem: { fontSize: 12, color: "#444" },
  btnRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flex: 1,
    justifyContent: "center",
    marginHorizontal: 4,
  },
  btnText: { color: "#fff", fontSize: 13, marginLeft: 6 },
  statusBox: {
    marginTop: 10,
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
    color: "#777",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    height: 100,
    textAlignVertical: "top",
  },
  modalBtnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  modalBtn: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  modalBtnText: { color: "#fff", fontWeight: "600" },
});
