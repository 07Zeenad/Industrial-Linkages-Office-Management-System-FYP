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
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import BASE_URL from "../../components/Config";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ApprovedInternshipsScreen = () => {
  const navigation = useNavigation();
  const [approvedList, setApprovedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState([]);

  // 🔹 Fetch approved internships
  const fetchApprovedInternships = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/AD/approved-internships`);
      const result = await response.json();

      if (result?.Status === "Success" && Array.isArray(result.Data)) {
        setApprovedList(result.Data);
      } else {
        setApprovedList([]);
      }
    } catch (error) {
      console.log("Error fetching approved internships:", error);
      Alert.alert("Error", "Failed to load approved internships.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovedInternships();
  }, []);

  // 🔹 Expand / collapse card
  const toggleExpand = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // 🔹 Render internship card
  const renderCard = ({ item }) => {
    const isExpanded = expandedIds.includes(item.jobintern_id);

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

            {/* ✅ Status Box Only */}
            <View style={[styles.statusBox, { backgroundColor: "#C8F7C5" }]}>
              <Text style={{ color: "#2ECC71", fontWeight: "bold" }}>
                Approved & Active
              </Text>
            </View>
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
        <Text style={styles.titleHeader}>Approved Internships</Text>
        <View style={{ width: 35 }} />
      </View>

      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 50 }} />
        ) : approvedList.length === 0 ? (
          <Text style={styles.emptyText}>No approved internships found.</Text>
        ) : (
          <FlatList
            data={approvedList}
            keyExtractor={(item) => item.jobintern_id.toString()}
            renderItem={renderCard}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default ApprovedInternshipsScreen;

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
  expandBox: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 8,
  },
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
});
