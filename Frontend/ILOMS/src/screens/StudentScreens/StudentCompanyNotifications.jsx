import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "../../components/Config";

const StudentCompanyNotifications = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [currentTab, setCurrentTab] = useState("Notifications");
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const regNo = await AsyncStorage.getItem("studentId"); // make sure studentId is saved
      if (!regNo) {
        Alert.alert("Error", "Registration number not found. Please login again.");
        setLoading(false);
        return;
      }

      const url = `${BASE_URL}/api/student/notifications/${regNo}`;
      console.log("Fetching notifications:", url);

      const response = await fetch(url);
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (data.success && data.notifications) {
        setNotifications(data.notifications);
        if (data.notifications.length > 0 && data.notifications[0].student_name) {
          setFullName(data.notifications[0].student_name);
        }
      } else {
        setNotifications([]);
        console.log("No notifications found or API returned failure.");
      }
    } catch (err) {
      console.log("Notification Error:", err);
      Alert.alert("Error", "Failed to load notifications. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadNotifications();
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Loading notifications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {/* ======= HEADER ======= */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* ======= STUDENT NAME ======= */}
      {fullName ? (
        <View style={styles.studentNameWrapper}>
          <Text style={styles.studentName}>Welcome, {fullName}</Text>
        </View>
      ) : null}

      {/* ======= NOTIFICATIONS LIST ======= */}
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {notifications.length > 0 ? (
          notifications.map((item) => (
            <View key={item.notification_id} style={styles.card}>
              <View style={styles.iconBox}>
                <Icon name="notifications" size={22} color="#fff" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.notification_title}</Text>
                <Text style={styles.cardMsg}>{item.message}</Text>
                <Text style={styles.time}>
                  {new Date(item.sent_datetime).toLocaleString()}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noData}>No notifications available.</Text>
        )}
      </ScrollView>

      {/* ======= BOTTOM NAVBAR ======= */}
      <View style={styles.navbar}>
        {[
          { icon: "home", text: "Home", route: "StudentHomeScreen" },
          { icon: "school", text: "Companies", route: "CompaniesShowStdSide" },
          { icon: "notifications", text: "Notifications", route: "StudentCompanyNotifications" },
        ].map((tab, i) => (
          <TouchableOpacity
            key={i}
            style={styles.navItem}
            onPress={() => {
              setCurrentTab(tab.text);
              navigation.navigate(tab.route);
            }}
          >
            <Icon
              name={tab.icon}
              size={26}
              color={currentTab === tab.text ? "#007bff" : "#999"}
            />
            <Text
              style={[
                styles.navText,
                { color: currentTab === tab.text ? "#007bff" : "#999" },
              ]}
            >
              {tab.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default StudentCompanyNotifications;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    backgroundColor: "#f9f9f9",
  },
  title: { fontSize: 20, fontWeight: "bold", flex: 1, textAlign: "center" },

  studentNameWrapper: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: "#eef6ff" },
  studentName: { fontSize: 16, fontWeight: "600", color: "#007bff" },

  container: { flex: 1, paddingHorizontal: 16, marginBottom: 70, marginTop: 10 },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    marginVertical: 6,
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconBox: {
    width: 40,
    height: 40,
    backgroundColor: "#007bff",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#333" },
  cardMsg: { marginTop: 4, fontSize: 14, color: "#555" },
  time: { marginTop: 6, fontSize: 12, color: "#777" },
  noData: { textAlign: "center", marginTop: 20, fontSize: 14, color: "#999" },

  navbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: 65,
    backgroundColor: "#f1f1f1",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  navItem: { alignItems: "center" },
  navText: { fontSize: 12, marginTop: 3, color: "#333" },
});
