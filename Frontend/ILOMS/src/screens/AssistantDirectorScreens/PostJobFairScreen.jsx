import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Platform,
  Image,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { launchImageLibrary } from "react-native-image-picker";
import { useNavigation } from "@react-navigation/native";
import BASE_URL from "../../components/Config";

const PostJobFairScreen = () => {
  const navigation = useNavigation();

  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(1); // Home=0, Job Fairs=1

  const adId = 2; // Hardcoded Assistant Director ID

  // Pick image from gallery
  const pickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: "photo",
      quality: 0.8,
    });
    if (result.assets && result.assets.length > 0) {
      setImage(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!title || !venue || !date || !description) {
      Alert.alert("Error", "Please fill all fields.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("venue", venue);
      formData.append("date", date);
      formData.append("description", description);
      formData.append("ad_id", adId);

      if (image) {
        formData.append("file", {
          uri: Platform.OS === "ios" ? image.uri.replace("file://", "") : image.uri,
          name: image.fileName || "jobfair.jpg",
          type: image.type || "image/jpeg",
        });
      }

      const res = await fetch(`${BASE_URL}/api/AD/postjobfair`, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const data = await res.json();
      if (res.ok) {
        Alert.alert("Success", data || "Job Fair posted successfully!");
        navigation.goBack();
      } else {
        Alert.alert("Error", data || "Something went wrong.");
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const navbarTabs = [
    { icon: "home", label: "Home", screen: "AssistantDirectorHomeScreen" },
    { icon: "work", label: "Job Fairs", screen: "JobFairsScreen" },
    { icon: "school", label: "Internships", screen: null },
    { icon: "business", label: "Companies", screen: null },
  ];

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Post Job Fair</Text>
        <View style={styles.profilePlaceholder}>
          <Text style={styles.profileInitial}>AD</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.label}>Job Fair Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter job fair title"
          value={title}
          onChangeText={setTitle}
          placeholderTextColor='black'
        />

        <Text style={styles.label}>Venue</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter venue"
          value={venue}
          onChangeText={setVenue}
           placeholderTextColor='black'
        />

        <Text style={styles.label}>Date</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
           placeholderTextColor='black'
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, { height: 100 }]}
          placeholder="Enter description"
          value={description}
          onChangeText={setDescription}
           placeholderTextColor='black'
          multiline
        />

        <Text style={styles.label}>Upload Image (Optional)</Text>
        <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
          <Text style={styles.btnText}>{image ? "Change Image" : "Choose Image"}</Text>
        </TouchableOpacity>
        {image && <Image source={{ uri: image.uri }} style={styles.previewImage} />}

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.btnText}>{loading ? "Posting..." : "Post Job Fair"}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Navbar */}
      <View style={styles.navbar}>
        {navbarTabs.map((tab, index) => {
          const isActive = index === activeTab;
          return (
            <TouchableOpacity
              key={index}
              style={styles.navItem}
              onPress={() => {
                setActiveTab(index);
                if (tab.screen) navigation.navigate(tab.screen);
              }}
            >
              <Icon name={tab.icon} size={26} color={isActive ? "#007bff" : "#555"} />
              <Text style={[styles.navText, { color: isActive ? "#007bff" : "#333" }]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

export default PostJobFairScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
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
  profilePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#4AE9C8",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInitial: { color: "#fff", fontWeight: "bold" },
  label: { fontSize: 14, fontWeight: "600", marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: "#f9f9f9",
  },
  uploadBtn: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 6,
  },
  previewImage: { width: "100%", height: 150, marginTop: 10, borderRadius: 10 },
  submitBtn: {
    backgroundColor: "#28a745",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "600" },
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
  navText: { fontSize: 12, marginTop: 3 },
});
