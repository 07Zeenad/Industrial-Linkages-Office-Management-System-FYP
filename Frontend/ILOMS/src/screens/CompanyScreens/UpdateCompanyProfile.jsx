import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "../../components/Config";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import { launchImageLibrary } from "react-native-image-picker";

const UpdateCompanyProfile = () => {
  const navigation = useNavigation();
  const [company, setCompany] = useState({});
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [techList, setTechList] = useState([]);
  const [newTech, setNewTech] = useState("");
  const [editingTech, setEditingTech] = useState(null); // currently editing tech

  useEffect(() => {
    fetchCompanyDetails();
  }, []);

  // Fetch company info
  const fetchCompanyDetails = async () => {
    try {
      setLoading(true);
      const companyId = await AsyncStorage.getItem("companyId");
      if (!companyId) throw new Error("Company ID not found");

      const res = await fetch(`${BASE_URL}/api/company/${companyId}`);
      const data = await res.json();
      setCompany(data);
      setLogo(data.c_logo ? `${BASE_URL}${data.c_logo}` : null);

      const techRes = await fetch(
        `${BASE_URL}/api/company/technologies/bycompany/${companyId}`
      );
      const techData = await techRes.json();
      setTechList(techData.reverse()); // latest on top
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to load company info");
    } finally {
      setLoading(false);
    }
  };

  // Pick Logo
  const pickLogo = () => {
    launchImageLibrary({ mediaType: "photo", quality: 0.8 }, (response) => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets && response.assets[0];
      if (asset?.uri) setLogo(asset.uri);
    });
  };

  // Update company + techs
  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      const companyId = company.c_id;
      const formData = new FormData();

      formData.append("c_name", company.c_name);
      formData.append("c_email", company.c_email);
      formData.append("c_address", company.c_address);
      formData.append("c_focal_person", company.c_focalperson);

      if (logo && !logo.includes("/Uploads/")) {
        formData.append("file", {
          uri: logo,
          type: "image/jpeg",
          name: "company_logo.jpg",
        });
      }

      const res = await fetch(`${BASE_URL}/api/company/update/${companyId}`, {
        method: "PUT",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to update company info");

      await updateTechnologies(companyId);
      Alert.alert("✅ Success", "Profile updated successfully!");
      fetchCompanyDetails();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // Update or add techs
  const updateTechnologies = async (companyId) => {
    for (const tech of techList) {
      const body = {
        c_id: companyId,
        tech_name: tech.tech_name,
        experience_years: parseInt(tech.experience_years) || 0,
      };

      const url = tech.tech_id
        ? `${BASE_URL}/api/company/technologies/update/${tech.tech_id}`
        : `${BASE_URL}/api/company/technologies/add`;

      await fetch(url, {
        method: tech.tech_id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }
  };

  const handleDeleteTech = async (tech) => {
    try {
      if (tech.tech_id) {
        await fetch(`${BASE_URL}/api/company/technologies/delete/${tech.tech_id}`, {
          method: "DELETE",
        });
      }
      setTechList(techList.filter((t) => t !== tech));
    } catch {
      Alert.alert("Error", "Failed to delete technology");
    }
  };

  const handleAddTech = () => {
    if (!newTech.trim()) return;
    const newItem = { tech_name: newTech, experience_years: "0" };
    setTechList([newItem, ...techList]);
    setNewTech("");
  };

  const handleEditTech = (tech) => {
    setEditingTech(tech);
  };

  const handleSaveEditedTech = () => {
    setEditingTech(null);
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* ✅ Header (Non-clickable) */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Update Company</Text>
        <View>
          {logo ? (
            <Image source={{ uri: logo }} style={styles.headerLogo} />
          ) : (
            <Icon name="business" size={30} color="#999" />
          )}
        </View>
      </View>

      {/* ✅ Logo Section */}
      <TouchableOpacity onPress={pickLogo} style={styles.logoContainer}>
        {logo ? (
          <Image source={{ uri: logo }} style={styles.logo} />
        ) : (
          <Icon name="image" size={90} color="#999" />
        )}
        <Text style={styles.editText}>Tap to change logo</Text>
      </TouchableOpacity>

      {/* ✅ Company Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Company Details</Text>

        <TextInput
          style={styles.input}
          placeholder="Company Name"
          value={company.c_name}
          onChangeText={(text) => setCompany({ ...company, c_name: text })}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={company.c_email}
          onChangeText={(text) => setCompany({ ...company, c_email: text })}
        />
        <TextInput
          style={styles.input}
          placeholder="Focal Person"
          value={company.c_focalperson}
          onChangeText={(text) => setCompany({ ...company, c_focalperson: text })}
        />
        <TextInput
          style={styles.input}
          placeholder="Address"
          value={company.c_address}
          onChangeText={(text) => setCompany({ ...company, c_address: text })}
        />
      </View>

      {/* ✅ Technologies Section */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Technologies</Text>

        {/* Existing Tech List */}
        {techList.map((tech, index) => (
          <View key={index} style={styles.techRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.techName}>
                {tech.tech_name} ({tech.experience_years} yrs)
              </Text>
            </View>
            <View style={styles.techIcons}>
              <TouchableOpacity onPress={() => handleEditTech(tech)}>
                <Icon name="edit" size={22} color="#007bff" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDeleteTech(tech)}
                style={{ marginLeft: 10 }}
              >
                <Icon name="delete" size={22} color="red" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Edit Mode Fields */}
        {editingTech && (
          <View style={styles.editContainer}>
            <TextInput
              style={styles.input}
              placeholder="Technology Name"
              value={editingTech.tech_name}
              onChangeText={(text) =>
                setEditingTech({ ...editingTech, tech_name: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Experience (years)"
              keyboardType="numeric"
              value={String(editingTech.experience_years)}
              onChangeText={(text) =>
                setEditingTech({
                  ...editingTech,
                  experience_years: text.replace(/[^0-9]/g, ""),
                })
              }
            />
            <TouchableOpacity
              style={styles.saveEditBtn}
              onPress={() => {
                const updated = techList.map((t) =>
                  t === editingTech ? editingTech : t
                );
                setTechList(updated);
                handleSaveEditedTech();
              }}
            >
              <Text style={styles.saveText}>Save Edit</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Add New Tech */}
        <View style={styles.addTechContainer}>
          <TextInput
            style={styles.addInput}
            placeholder="Add new technology"
            value={newTech}
            onChangeText={setNewTech}
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleAddTech}>
            <Icon name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ✅ Save Button */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateProfile}>
        <Text style={styles.saveText}>Save All Changes</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default UpdateCompanyProfile;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f9fafc",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  headerLogo: {
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  logoContainer: {
    alignItems: "center",
    marginVertical: 15,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  editText: {
    color: "#007bff",
    marginTop: 6,
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#007bff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#fafafa",
    color: "#000",
  },
  techRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  techName: {
    fontSize: 16,
    color: "#333",
  },
  techIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  editContainer: {
    marginTop: 10,
    backgroundColor: "#eef5ff",
    borderRadius: 10,
    padding: 10,
  },
  addTechContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  addInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fdfdfd",
  },
  addBtn: {
    backgroundColor: "#007bff",
    borderRadius: 10,
    padding: 10,
    marginLeft: 8,
  },
  saveBtn: {
    backgroundColor: "#28a745",
    padding: 15,
    borderRadius: 12,
    marginTop: 5,
  },
  saveEditBtn: {
    backgroundColor: "#007bff",
    padding: 10,
    borderRadius: 10,
    marginTop: 5,
  },
  saveText: {
    textAlign: "center",
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
