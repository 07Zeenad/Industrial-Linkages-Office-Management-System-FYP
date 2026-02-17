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

const CompanyChangePasswordScreen = ({ route, navigation }) => {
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

  // 🔹 Handle Change Password
  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "All fields are required.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New and confirm password do not match.");
      return;
    }
    if (!companyId) {
      Alert.alert("Error", "Company ID not found.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/company/changepassword`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          CompanyID: parseInt(companyId),
          OldPassword: oldPassword,
          NewPassword: newPassword,
          ConfirmPassword: confirmPassword,
        }),
      });

      const text = await response.text();
      console.log("API Response:", text);

      if (!response.ok) throw new Error(text);

      Alert.alert("Success", text, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Error", err.message || "Failed to change password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ✅ Styled Header (same as UpdateCompanyProfile) */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Change Password</Text>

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

      {/* Form */}
      <View style={styles.form}>
        {/* Old Password */}
        <Text style={styles.label}>Old Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            secureTextEntry={!showOld}
            style={styles.input}
            placeholder="Enter old password"
            placeholderTextColor="#999"
            value={oldPassword}
            onChangeText={setOldPassword}
          />
          <TouchableOpacity onPress={() => setShowOld(!showOld)} style={styles.eyeIcon}>
            <Icon
              name={showOld ? "visibility" : "visibility-off"}
              size={22}
              color="black"
            />
          </TouchableOpacity>
        </View>

        {/* New Password */}
        <Text style={styles.label}>New Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            secureTextEntry={!showNew}
            style={styles.input}
            placeholder="Enter new password"
            placeholderTextColor="#999"
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <TouchableOpacity onPress={() => setShowNew(!showNew)} style={styles.eyeIcon}>
            <Icon
              name={showNew ? "visibility" : "visibility-off"}
              size={22}
              color="black"
            />
          </TouchableOpacity>
        </View>

        {/* Confirm Password */}
        <Text style={styles.label}>Confirm Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            secureTextEntry={!showConfirm}
            style={styles.input}
            placeholder="Re-enter new password"
            placeholderTextColor="#999"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity
            onPress={() => setShowConfirm(!showConfirm)}
            style={styles.eyeIcon}
          >
            <Icon
              name={showConfirm ? "visibility" : "visibility-off"}
              size={22}
              color="black"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.7 }]}
          onPress={handleChangePassword}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Change Password</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CompanyChangePasswordScreen;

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
