// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
//   Alert,
//   ActivityIndicator,
//   Image
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import Icon from "react-native-vector-icons/MaterialIcons"; // 👈 for back arrow
// import { useNavigation } from "@react-navigation/native";

// const BASE_URL = "http://192.168.100.21/ILOMSAppWebApi/api/company"; // ✅ Update base URL if needed

// const CompanySendMouRequest = () => {
//   const navigation = useNavigation();
//   const [ad, setAd] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [title, setTitle] = useState("Job MOU 2026");
//   const [purpose, setPurpose] = useState("");
//   const [description, setDescription] = useState("");
//   const [mouId, setMouId] = useState(null);

//   useEffect(() => {
//     fetchAssistantDirector();
//   }, []);

//   // ✅ Get Assistant Director info
//   const fetchAssistantDirector = async () => {
//     try {
//       const response = await fetch(`${BASE_URL}/getassistantdirector`);
//       const data = await response.json();
//       if (data && data.length > 0) {
//         setAd(data[0]); // only one AD exists
//       } else {
//         Alert.alert("Error", "No Assistant Director found.");
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to load AD data.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ✅ Send MOU Request
//   const sendMouRequest = async () => {
//     try {
//       const c_id = await AsyncStorage.getItem("companyId");
//       if (!c_id) return Alert.alert("Error", "Company ID not found.");

//       if (!title || !purpose || !description) {
//         return Alert.alert("Missing Info", "Please fill all fields.");
//       }

//       setLoading(true);

//       const requestData = {
//         c_id: parseInt(c_id),
//         ad_id: ad.ad_id,
//         mou_title: title,
//         mou_purpose: purpose,
//         mou_description: description,
//       };

//       const response = await fetch(`${BASE_URL}/sendmoucompany`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(requestData),
//       });

//       const result = await response.json();

//       if (response.ok) {
//         setMouId(result.mou_id);
//         Alert.alert("✅ Success", "MOU request sent successfully!");
//       } else {
//         Alert.alert("❌ Error", result.message || "Failed to send MOU.");
//       }
//     } catch (error) {
//       Alert.alert("Error", "Something went wrong while sending request.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ✅ Edit and Delete placeholders
//   const editMou = () => {
//     Alert.alert("Edit", "Edit MOU feature coming soon!");
//   };

//   const deleteMou = () => {
//     Alert.alert("Delete", "Delete MOU feature coming soon!");
//   };

//   return (
//     <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
//       {/* ✅ Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Icon name="arrow-back" size={26} color="#fff" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Send MOU Request</Text>
//       </View>

//       <ScrollView contentContainerStyle={styles.container}>
//         <View style={styles.mouCard}>
//                     <Image
//                       source={require('../../assets/images/mou.jpg')} // Hardcoded image
//                       style={styles.mouImage}
//                       resizeMode="cover"
//                     />
//                      </View>
//         {loading ? (
//           <ActivityIndicator size="large" color="#000" style={{ marginTop: 50 }} />
//         ) : (
//           <>
//             {/* AD Info Card */}
//             <View style={styles.card}>
//               <Text style={styles.label}>Assistant Director ID:</Text>
//               <Text style={styles.value}>{ad?.ad_id}</Text>

//               <Text style={[styles.label, { marginTop: 10 }]}>Assistant Director Name:</Text>
//               <Text style={styles.value}>{ad?.institute_representative}</Text>
//             </View>

//             {/* MOU Form */}
//             <Text style={styles.label}>MOU Title</Text>
//             <TextInput
//               value={title}
//               onChangeText={setTitle}
//               style={styles.input}
//               placeholder="Enter MOU Title"
//               placeholderTextColor='black'
//             />

//             <Text style={styles.label}>Purpose</Text>
//             <TextInput
//               value={purpose}
//               onChangeText={setPurpose}
//               style={styles.input}
//               placeholder="Enter MOU Purpose"
//                placeholderTextColor='black'
//             />

//             <Text style={styles.label}>Description</Text>
//             <TextInput
//               value={description}
//               onChangeText={setDescription}
//               style={[styles.input, { height: 100 }]}
//                placeholderTextColor='black'
//               placeholder="Enter Description"
//               multiline
//             />

//             {/* Buttons */}
//             {!mouId ? (
//               <TouchableOpacity style={styles.button} onPress={sendMouRequest}>
//                 <Text style={styles.buttonText}>Send Request</Text>
//               </TouchableOpacity>
//             ) : (
//               <View style={styles.actionButtons}>
//                 <TouchableOpacity
//                   style={[styles.button, { backgroundColor: "#4CAF50", flex: 1, marginRight: 5 }]}
//                   onPress={editMou}
//                 >
//                   <Text style={styles.buttonText}>Edit</Text>
//                 </TouchableOpacity>

//                 <TouchableOpacity
//                   style={[styles.button, { backgroundColor: "#E53935", flex: 1, marginLeft: 5 }]}
//                   onPress={deleteMou}
//                 >
//                   <Text style={styles.buttonText}>Delete</Text>
//                 </TouchableOpacity>
//               </View>
//             )}
//           </>
//         )}
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   header: {
//     backgroundColor: "#1976D2",
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 15,
//     paddingHorizontal: 15,
//     elevation: 4,
//   },
//   backButton: {
//     marginRight: 10,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#fff",
//   },
//   container: {
//     padding: 20,
//   },
//   label: {
//     fontSize: 16,
//     marginTop: 10,
//     color: "#333",
//   },
//   value: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#555",
//   },
//   input: {
//     backgroundColor: "#fff",
//     borderRadius: 10,
//     padding: 10,
//     marginVertical: 8,
//     borderWidth: 1,
//     borderColor: "#ddd",
//   },
//   card: {
//     backgroundColor: "#fff",
//     padding: 15,
//     borderRadius: 10,
//     shadowColor: "#000",
//     shadowOpacity: 0.1,
//     shadowRadius: 5,
//     marginBottom: 15,
//   },
//   button: {
//     backgroundColor: "#1976D2",
//     padding: 15,
//     borderRadius: 10,
//     marginTop: 15,
//     alignItems: "center",
//   },
//   buttonText: {
//     color: "#fff",
//     fontWeight: "bold",
//   },
//   actionButtons: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//   },
//     mouCard: { backgroundColor: '#f9f9f9', padding: 16, borderRadius: 10, marginBottom: 20 },
//   mouImage: { width: '100%', height: 180, borderRadius: 10, marginBottom: 10 },
// });

// export default CompanySendMouRequest;


import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";

import BASE_URL from '../../components/Config';

// const BASE_URL = "http://192.168.100.21/ILOMSAppWebApi";

const CompanySendMouRequest = () => {
  const navigation = useNavigation();
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("Job MOU 2026");
  const [purpose, setPurpose] = useState("");
  const [description, setDescription] = useState("");
  const [mouId, setMouId] = useState(null);

  useEffect(() => {
    fetchAssistantDirector();
  }, []);

  // ✅ Fetch Assistant Director
  const fetchAssistantDirector = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/company/getassistantdirector`);
      const data = await res.json();
      if (data && data.length > 0) setAd(data[0]);
      else Alert.alert("Error", "No Assistant Director found.");
    } catch (error) {
      Alert.alert("Error", "Failed to load Assistant Director info.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Send MOU request from Company
  const sendMouRequest = async () => {
    try {
      const c_id = await AsyncStorage.getItem("companyId");
      if (!c_id) return Alert.alert("Error", "Company ID not found.");
      if (!title || !purpose || !description)
        return Alert.alert("Missing Info", "Please fill all fields.");

      setLoading(true);

      const requestData = {
        c_id: parseInt(c_id),
        ad_id: ad.ad_id,
        mou_title: title,
        mou_purpose: purpose,
        mou_description: description,
      };

      const res = await fetch(`${BASE_URL}/api/company/sendmoucompany`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      const result = await res.json();
      if (res.ok) {
        setMouId(result.mou_id);
        Alert.alert("Success", "MOU request sent successfully!");
      } else {
        Alert.alert("Error", result.message || "Failed to send MOU.");
      }
    } catch (err) {
      Alert.alert("Error", "Network issue while sending MOU.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Send MOU Request</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.mouCard}>
          <Image source={require('../../assets/images/mouu.png')} style={styles.mouImage} resizeMode="cover" />
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#000" style={{ marginTop: 50 }} />
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.label}>Assistant Director ID:</Text>
              <Text style={styles.value}>{ad?.ad_id}</Text>

              <Text style={[styles.label, { marginTop: 10 }]}>Assistant Director Name:</Text>
              <Text style={styles.value}>{ad?.institute_representative}</Text>
            </View>

            <Text style={styles.label}>MOU Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              style={styles.input}
              placeholder="Enter MOU Title"
              placeholderTextColor="black"
            />

            <Text style={styles.label}>Purpose</Text>
            <TextInput
              value={purpose}
              onChangeText={setPurpose}
              style={styles.input}
              placeholder="Enter MOU Purpose"
              placeholderTextColor="black"
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              style={[styles.input, { height: 100 }]}
              placeholder="Enter Description"
              placeholderTextColor="black"
              multiline
            />

            {!mouId ? (
              <TouchableOpacity style={styles.button} onPress={sendMouRequest}>
                <Text style={styles.buttonText}>Send Request</Text>
              </TouchableOpacity>
            ) : (
              <Text style={{ color: 'green', marginTop: 10, textAlign: 'center' }}>
                ✅ Request already sent
              </Text>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#1976D2",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 15,
    elevation: 4,
  },
  backButton: { marginRight: 10 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  container: { padding: 20 },
  label: { fontSize: 16, marginTop: 10, color: "#333" },
  value: { fontSize: 16, fontWeight: "600", color: "#555" },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#1976D2",
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  mouCard: { backgroundColor: '#f9f9f9', padding: 16, borderRadius: 10, marginBottom: 20 },
  mouImage: { width: '100%', height: 180, borderRadius: 10, marginBottom: 10 },
});

export default CompanySendMouRequest;
