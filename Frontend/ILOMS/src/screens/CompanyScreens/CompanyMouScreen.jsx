
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import CheckBox from "@react-native-community/checkbox";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

import BASE_URL from '../../components/Config';

// const BASE_URL = "http://192.168.100.21/ILOMSAppWebApi";

const CompanyMouScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const [companyLogo, setCompanyLogo] = useState(null);
  const [mouData, setMouData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [companyId, setCompanyId] = useState(null);

  useEffect(() => {
    const getCompanyId = async () => {
      const id = await AsyncStorage.getItem("companyId");
      setCompanyId(id);
    };
    getCompanyId();
  }, []);

  useEffect(() => {
    if (companyId) {
      fetchMouData();
      fetchCompanyDetails();
    }
  }, [companyId, isFocused]);

  const fetchCompanyDetails = async () => {
    try {
      const companyId = await AsyncStorage.getItem("companyId");
      if (!companyId) return;
      const resp = await fetch(`${BASE_URL}/api/company/get-by-id/${companyId}`);
      const data = await resp.json();
      if (data && data.c_logo) setCompanyLogo(data.c_logo);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMouData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/company/mou-requests/${companyId}`);
      const data = await res.json();
      if (data && data.length > 0) setMouData(data[0]);
      else setMouData(null);
    } catch (error) {
      Alert.alert("Error", "Unable to fetch MOU data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSigned = async () => {
    if (!accepted) {
      Alert.alert("Notice", "You must accept terms & conditions.");
      return;
    }
    try {
      const res = await fetch(`${BASE_URL}/api/company/signmou/${mouData.mou_id}`, {
        method: "PUT",
      });
      if (res.ok) {
        Alert.alert("Success", "MOU signed successfully!");
        fetchMouData();
      } else Alert.alert("Error", "Failed to sign MOU.");
    } catch {
      Alert.alert("Error", "Network issue while signing MOU.");
    }
  };

  const handleReject = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/company/rejectmou/${mouData.mou_id}`, {
        method: "PUT",
      });
      if (res.ok) {
        Alert.alert("Rejected", "MOU has been rejected.");
        fetchMouData();
      } else Alert.alert("Error", "Failed to reject MOU.");
    } catch {
      Alert.alert("Error", "Network issue while rejecting MOU.");
    }
  };

  const handleSendRequest = () => navigation.navigate("CompanySendMouRequest");

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back-ios" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>MOU Requests</Text>

        {companyLogo ? (
          <Image
            source={{ uri: `${BASE_URL}/${companyLogo}` }}
            style={styles.profileImage}
          />
        ) : (
          <View style={styles.profilePlaceholder}>
            <Text style={styles.profileInitial}>C</Text>
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* MOU Image */}
        <View style={styles.mouCard}>
          <Image
            source={require("../../assets/images/mouu.png")}
            style={styles.mouImage}
            resizeMode="cover"
          />
        </View>

        {mouData ? (
          mouData.initiator_role === 2 ? (
            // ✅ MOU initiated by AD (Accept/Reject)
            <View style={styles.mouCard}>
              <Text style={styles.mouTitle}>Memorandum of Understanding (MOU)</Text>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Between</Text>
                <Text style={styles.sectionTitle}>{mouData.institute_name}</Text>
                <Text style={styles.sectionText}>Address: {mouData.institute_address}</Text>
                <Text style={styles.sectionText}>
                  Designation: {mouData.institute_designation}
                </Text>
                <Text style={styles.sectionText}>
                  Representative: {mouData.institute_representative}
                </Text>
              </View>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>And</Text>
                <Text style={styles.sectionTitle}>{mouData.company_name}</Text>
                <Text style={styles.sectionText}>Address: {mouData.company_address}</Text>
                <Text style={styles.sectionText}>
                  Representative: {mouData.company_representative}
                </Text>
              </View>
              <Text style={styles.mouDate}>
                Sent: {new Date(mouData.sent_date).toLocaleDateString()}
              </Text>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Title</Text>
                <Text style={styles.sectionText}>{mouData.mou_title}</Text>
                <Text style={styles.sectionTitle}>Purpose</Text>
                <Text style={styles.sectionText}>{mouData.mou_purpose}</Text>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.sectionText}>{mouData.mou_description}</Text>
              </View>

              <View style={styles.checkboxContainer}>
                <CheckBox value={accepted} onValueChange={setAccepted} />
                <Text style={styles.checkboxText}>I accept terms & conditions</Text>
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: "#28a745" }]}
                  onPress={handleSigned}
                >
                  <Text style={styles.btnText}>Sign</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: "#dc3545" }]}
                  onPress={handleReject}
                >
                  <Text style={styles.btnText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            // ✅ MOU initiated by Company (View only)
            <View style={styles.mouCard}>
              <Text style={styles.sectionTitle}>MOU Sent to AD</Text>
              <Text style={styles.sectionText}>Title: {mouData.mou_title}</Text>
              <Text style={styles.sectionText}>Purpose: {mouData.mou_purpose}</Text>
              <Text style={styles.sectionText}>Status: {mouData.mou_status}</Text>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#007bff", marginTop: 15 }]}
                onPress={handleSendRequest}
              >
                <Text style={styles.btnText}>Edit or View Details</Text>
              </TouchableOpacity>
            </View>
          )
        ) : (
          // ✅ No MOU yet
          <View style={styles.noMouContainer}>
            <Text style={styles.emptyText}>No MOU requests yet</Text>
            <TouchableOpacity style={styles.sendBtn} onPress={handleSendRequest}>
              <Text style={styles.sendBtnText}>Send MOU Request</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ✅ Bottom Navbar */}
      <View style={styles.navbar}>
        {["home", "work", "school", "event"].map((icon, i) => {
          const activeIndex = 1; // Active tab: MOU
          const isActive = i === activeIndex;

          const handlePress = () => {
            if (i === 0) navigation.navigate("CompanyHomeScreen");
            else if (i === 1) navigation.navigate("CompanyMouScreen");
            else if (i === 2) navigation.navigate("PostInternship");
            else if (i === 3) navigation.navigate('HiredStudents'); // 
          };

          return (
            <TouchableOpacity key={i} style={styles.navItem} onPress={handlePress}>
              <Icon name={icon} size={26} color={isActive ? "#007bff" : "#555"} />
              <Text style={[styles.navText, isActive && { color: "#007bff" }]}>
                {["Home", "Mou", "Internships", "Hired"][i]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

export default CompanyMouScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("1.5%"),
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    backgroundColor: "#f9f9f9",
  },
  headerTitle: {
    fontSize: wp("4.8%"),
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
    color: "#333",
  },
  profileImage: {
    width: wp("10%"),
    height: wp("10%"),
    borderRadius: wp("5%"),
  },
  profilePlaceholder: {
    width: wp("10%"),
    height: wp("10%"),
    borderRadius: wp("5%"),
    backgroundColor: "#4AE9C8",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInitial: { color: "#fff", fontWeight: "bold", fontSize: wp("4%") },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: wp("5%"), paddingBottom: hp("15%") },
  mouCard: {
    backgroundColor: "#f9f9f9",
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
  },
  mouImage: { width: "100%", height: 180, borderRadius: 10, marginBottom: 10 },
  mouTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 6,
    alignSelf: "center",
  },
  section: { marginBottom: 12 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 2,
    alignSelf: "center",
  },
  sectionText: { fontSize: 14, color: "#333", lineHeight: 22 },
  mouDate: { fontSize: 16, color: "#666", marginBottom: 10 },
  checkboxContainer: { flexDirection: "row", alignItems: "center", marginVertical: 10 },
  checkboxText: { marginLeft: 8, fontSize: 14, color: "#333" },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  btn: { flex: 0.48, padding: 12, borderRadius: 6, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "bold" },
  noMouContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  emptyText: { fontSize: 14, color: "#777", marginBottom: 12 },
  sendBtn: {
    backgroundColor: "#007bff",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  sendBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  navbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: hp("8%"),
    backgroundColor: "#f1f1f1",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  navItem: { alignItems: "center" },
  navText: { fontSize: wp("3%"), marginTop: 2, color: "#555" },
});
