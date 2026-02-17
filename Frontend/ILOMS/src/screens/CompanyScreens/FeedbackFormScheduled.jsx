import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Icon from "react-native-vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "../../components/Config";

const FeedbackFormScheduled = ({ route, navigation }) => {
  const { interviewId, studentName } = route.params;

  const [isHired, setIsHired] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [joiningDate, setJoiningDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [companyLogo, setCompanyLogo] = useState(null);

  // 🔹 Fetch company logo from API using stored companyId
  useEffect(() => {
    const fetchCompanyLogo = async () => {
      try {
        const companyId = await AsyncStorage.getItem("companyId");
        if (!companyId) return;

        const response = await fetch(`${BASE_URL}/api/company/${companyId}`);
        const data = await response.json();

        if (response.ok && data && data.c_logo) {
          setCompanyLogo(`${BASE_URL}/${data.c_logo}`);
        }
      } catch (error) {
        console.log("Error fetching company logo:", error);
      }
    };

    fetchCompanyLogo();
  }, []);

  // 🔹 Date Picker Change
  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setJoiningDate(selectedDate);
  };

  // 🔹 Submit Feedback
  const submitFeedback = async () => {
    if (isHired === null) {
      Alert.alert("Validation", "Please select whether the student is hired or not.");
      return;
    }

    if (isHired && !joiningDate) {
      Alert.alert("Validation", "Please select a joining date for the hired student.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/company/interview/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          InterviewId: interviewId,
          IsHired: isHired,
          Feedback: feedback,
          JoiningDate: isHired ? joiningDate : null,
        }),
      });

      const result = await response.json();
      if (response.ok && result.success) {
        Alert.alert("Success", result.message, [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert("Error", result.message || "Failed to submit feedback.");
      }
    } catch (err) {
      console.log("Feedback error:", err);
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-back" size={26} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Interview Feedback</Text>

        {companyLogo ? (
          <Image source={{ uri: companyLogo }} style={styles.companyLogo} />
        ) : (
          <View style={styles.placeholderLogo}>
            <Icon name="business" size={22} color="#fff" />
          </View>
        )}
      </View>

      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.subtitle}>
          Candidate: <Text style={{ fontWeight: "bold" }}>{studentName}</Text>
        </Text>

        <Text style={styles.label}>Result:</Text>
        <View style={styles.choiceRow}>
          <TouchableOpacity
            style={[styles.choiceBtn, isHired === true && styles.selectedHired]}
            onPress={() => setIsHired(true)}
          >
            <Text style={[styles.choiceText, isHired === true && { color: "#fff" }]}>
              ✅ Hired
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.choiceBtn, isHired === false && styles.selectedNotHired]}
            onPress={() => setIsHired(false)}
          >
            <Text style={[styles.choiceText, isHired === false && { color: "#fff" }]}>
              ❌ Not Hired
            </Text>
          </TouchableOpacity>
        </View>

        {/* Joining Date */}
        {isHired && (
          <View style={{ marginVertical: 12 }}>
            <Text style={styles.label}>Joining Date:</Text>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowDatePicker(true)}
            >
              <Icon name="calendar-today" size={20} color="#4AE9C8" />
              <Text style={styles.dateText}>
                {joiningDate
                  ? joiningDate.toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "Select joining date"}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={joiningDate || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={onDateChange}
                minimumDate={new Date()}
              />
            )}
          </View>
        )}

        {/* Feedback Input */}
        <Text style={styles.label}>Company Feedback:</Text>
        <TextInput
          style={styles.input}
          placeholder="Write your feedback..."
          multiline
          numberOfLines={5}
          value={feedback}
          onChangeText={setFeedback}
        />

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.btn, loading && { opacity: 0.7 }]}
          disabled={loading}
          onPress={submitFeedback}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Submit Feedback</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FeedbackFormScheduled;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#333" },
  companyLogo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  placeholderLogo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#4AE9C8",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 18,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  subtitle: { fontSize: 16, color: "#555", marginBottom: 14 },
  label: { fontSize: 14, fontWeight: "600", color: "#333", marginBottom: 6 },
  choiceRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 10,
  },
  choiceBtn: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  selectedHired: { backgroundColor: "#4AE9C8", borderColor: "#4AE9C8" },
  selectedNotHired: { backgroundColor: "#dc3545", borderColor: "#dc3545" },
  choiceText: { fontSize: 16, fontWeight: "bold", color: "#333" },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#fdfdfd",
  },
  dateText: { marginLeft: 10, color: "#4AE9C8", fontSize: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    textAlignVertical: "top",
    fontSize: 14,
    backgroundColor: "#fff",
  },
  btn: {
    backgroundColor: "#4AE9C8",
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 24,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
