import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import BASE_URL from "../../components/Config";

const StudentPortfolioScreen = ({ route, navigation }) => {
  const { regNo } = route.params;
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/company/portfolio/${regNo}`);
        const data = await res.json();
        setPortfolio(data);
      } catch (err) {
        console.log(err);
        Alert.alert("Error", "Failed to load student portfolio.");
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, [regNo]);

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4AE9C8" />
        <Text style={{ marginTop: 8 }}>Loading portfolio...</Text>
      </View>
    );

  if (!portfolio)
    return (
      <View style={styles.center}>
        <Text>No portfolio found for this student.</Text>
      </View>
    );

  const imgUri = portfolio.s_profilepic
    ? `${BASE_URL}${portfolio.s_profilepic.startsWith("/") ? "" : "/"}${
        portfolio.s_profilepic
      }`.replace(/\\/g, "/")
    : `${BASE_URL}/Uploads/default-profile.png`;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Student Portfolio</Text>
        <View style={{ width: 26 }} /> {/* space for balance */}
      </View>

      {/* Profile Section */}
      <View style={styles.profileCard}>
        <Image source={{ uri: imgUri }} style={styles.profilePic} />
        <View style={{ marginLeft: 15 }}>
          <Text style={styles.name}>{portfolio.FullName}</Text>
          <Text style={styles.info}>{portfolio.s_email}</Text>
          <Text style={styles.info}>
            CGPA: <Text style={styles.bold}>{portfolio.CGPA}</Text>
          </Text>
          <Text style={styles.info}>Domicile: {portfolio.DOMICILE}</Text>
        </View>
      </View>

      {/* Section: Projects */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Projects</Text>
        {portfolio.Projects?.length > 0 ? (
          portfolio.Projects.map((p, i) => (
            <View key={i} style={styles.card}>
              <Text style={styles.cardTitle}>{p.p_title}</Text>
              <Text style={styles.cardText}>{p.p_description}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No projects listed.</Text>
        )}
      </View>

      {/* Section: Skills */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Skills</Text>
        {portfolio.Skills?.length > 0 ? (
          portfolio.Skills.map((s, i) => (
            <View key={i} style={styles.skillRow}>
              <Text style={styles.skillName}>{s.skill_name}</Text>
              <Text style={styles.skillLevel}>{s.skill_level}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No skills listed.</Text>
        )}
      </View>

      {/* Section: Technologies */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Technologies</Text>
        {portfolio.Technologies?.length > 0 ? (
          portfolio.Technologies.map((t, i) => (
            <View key={i} style={styles.techRow}>
              <Text style={styles.techName}>{t.tech_name}</Text>
              <Text style={styles.techLevel}>{t.tech_level}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No technologies listed.</Text>
        )}
      </View>

      {/* Interview Button */}
      <TouchableOpacity
        style={styles.interviewBtn}
        onPress={() => {
          navigation.navigate("InterviewScheduleScreen", { student: portfolio });
        }}
      >
        {/* <Text style={styles.interviewText}>Schedule Interview</Text> */}
      </TouchableOpacity>
    </ScrollView>
  );
};

export default StudentPortfolioScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 10 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 15,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },

  profileCard: {
    flexDirection: "row",
    backgroundColor: "#F9F9F9",
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eee",
  },
  profilePic: { width: 90, height: 90, borderRadius: 15 },
  name: { fontSize: 18, fontWeight: "700", color: "#222" },
  info: { fontSize: 14, color: "#555", marginTop: 3 },
  bold: { fontWeight: "700", color: "#111" },

  section: { marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#4AE9C8" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginTop: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  cardTitle: { fontWeight: "700", fontSize: 15, color: "#222" },
  cardText: { color: "#555", marginTop: 4, fontSize: 13 },
  emptyText: { color: "#888", marginTop: 5 },

  skillRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F2FAF9",
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  skillName: { fontWeight: "600", color: "#333" },
  skillLevel: { color: "#555" },

  techRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F9F9F9",
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  techName: { fontWeight: "600", color: "#333" },
  techLevel: { color: "#555" },

  interviewBtn: {
    backgroundColor: "#4AE9C8",
    borderRadius: 15,
    padding: 14,
    marginVertical: 30,
  },
  interviewText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
});
