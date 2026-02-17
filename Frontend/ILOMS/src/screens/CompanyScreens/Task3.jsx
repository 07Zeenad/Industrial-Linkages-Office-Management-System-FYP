import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Image,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import BASE_URL from "../../components/Config";

const Task3 = ({ route, navigation }) => {
  const [companyId, setCompanyId] = useState(route.params?.companyId || null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [companyLogo, setCompanyLogo] = useState(null);

  // Show/hide toggle states
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // 🔹 Get company info
  useEffect(() => {
    const fetchCompanyInfo = async () => {
      try {
        let id = companyId;
        if (!id) {
          id = await AsyncStorage.getItem("companyId");
          setCompanyId(id);
        }

        if (id) {
          const res = await fetch(`${BASE_URL}/api/company/home/${id}`);
          const data = await res.json();
          setCompanyLogo(data.c_logo || null);
        }
      } catch (error) {
        console.log("Company fetch error:", error);
      }
    };
    fetchCompanyInfo();
  }, []);

  

  return (
    <SafeAreaView style={styles.container}>
      {/* ✅ Styled Header (same as UpdateCompanyProfile) */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Task 3</Text>

        {companyLogo ? (
          <Image
            source={{
              uri: companyLogo.includes("/Uploads/")
                ? `${BASE_URL}${companyLogo.startsWith("/") ? "" : "/"}${companyLogo}`
                : `${BASE_URL}/${companyLogo}`,
            }}
            style={styles.headerLogo}
          />
        ) : (
          <View style={[styles.headerLogo, { backgroundColor: "#ccc" }]} />
        )}
      </View>

  
    </SafeAreaView>
  );
};

export default Task3

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  // ✅ Updated Header (same as UpdateCompanyProfile)
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    paddingVertical: 10,
    paddingHorizontal: 16,
    elevation: 2,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
  headerLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#4AE9C8",
  },

  form: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  label: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    backgroundColor: "#f9f9f9",
    marginBottom: 16,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#000",
  },
  eyeIcon: {
    paddingHorizontal: 10,
  },
  button: {
    backgroundColor: "#4AE9C8",
    borderRadius: 15,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
