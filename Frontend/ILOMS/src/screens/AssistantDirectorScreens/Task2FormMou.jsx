// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   Alert,
//   ActivityIndicator,
//   StyleSheet,
//   Image,
// } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { SafeAreaView } from "react-native-safe-area-context";
// import BASE_URL from "../../components/Config";

// const Task2FormMou = () => {
//   const [companyId, setCompanyId] = useState(route.params?.companyId || null);
//   const [oldPassword, setOldPassword] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [companyLogo, setCompanyLogo] = useState(null);

//   // Show/hide toggle states
//   const [showOld, setShowOld] = useState(false);
//   const [showNew, setShowNew] = useState(false);
//   const [showConfirm, setShowConfirm] = useState(false);
    
//   // 🔹 Get company info
//   useEffect(() => {
//     const fetchCompanyInfo = async () => {
//       try {
//         let id = companyId;
//         if (!id) {
//           id = await AsyncStorage.getItem("companyId");
//           setCompanyId(id);
//         }

//         if (id) {
//           const res = await fetch(`${BASE_URL}/api/company/home/${id}`);
//           const data = await res.json();
//           setCompanyLogo(data.c_logo || null);
//         }
//       } catch (error) {
//         console.log("Company fetch error:", error);
//       }
//     };
//     fetchCompanyInfo();
//   }, []);

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ✅ Styled Header (same as UpdateCompanyProfile) */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#000" />
//         </TouchableOpacity>

//         <Text style={styles.headerTitle}>Mou Form</Text>

//         {companyLogo ? (
//           <Image
//             source={{
//               uri: companyLogo.includes("/Uploads/")
//                 ? `${BASE_URL}${companyLogo.startsWith("/") ? "" : "/"}${companyLogo}`
//                 : `${BASE_URL}/${companyLogo}`,
//             }}
//             style={styles.headerLogo}
//           />
//         ) : (
//           <View style={[styles.headerLogo, { backgroundColor: "#ccc" }]} />
//         )}
//       </View>


//     </SafeAreaView>
//   );
// };

// export default Task2FormMou

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#fff",
//   },

//   // ✅ Updated Header (same as UpdateCompanyProfile)
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     backgroundColor: "white",
//     paddingVertical: 10,
//     paddingHorizontal: 16,
//     elevation: 2,
//   },
//   headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
//   headerLogo: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     borderWidth: 1,
//     borderColor: "#4AE9C8",
//   },

//   form: {
//     paddingHorizontal: 20,
//     marginTop: 30,
//   },
//   label: {
//     fontSize: 14,
//     color: "#333",
//     marginBottom: 6,
//   },
//   passwordContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 10,
//     backgroundColor: "#f9f9f9",
//     marginBottom: 16,
//   },
//   input: {
//     flex: 1,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     color: "#000",
//   },
//   eyeIcon: {
//     paddingHorizontal: 10,
//   },
//   button: {
//     backgroundColor: "#4AE9C8",
//     borderRadius: 15,
//     paddingVertical: 14,
//     alignItems: "center",
//     marginTop: 10,
//     marginBottom: 30,
//   },
//   buttonText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "bold",
//   },
// });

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

const Task2FormMou = ({ route, navigation }) => {

const [deadline, setDeadline] = useState('');

 
  return (
    <SafeAreaView style={styles.container}>
      {/* ✅ Styled Header (same as UpdateCompanyProfile) */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Mou Details</Text>

        
      </View>
       <View style={styles.field}>
                    <Text style={styles.label}>Deadline</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="YYYY-MM-DD"
                      value={deadline}
                      onChangeText={setDeadline}
                    />
                  </View>

    </SafeAreaView>
  );
};

export default Task2FormMou;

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
   wrapper: { flex: 1, backgroundColor: '#F4F4F4' },
  
    // ✅ Grey Header
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#3A3A3A',
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#2F2F2F',
    },
    headerBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#4A4A4A',
    },
    headerTitle: {
      flex: 1,
      textAlign: 'center',
      color: '#F2F2F2',
      fontSize: 16,
      fontWeight: '800',
      letterSpacing: 0.2,
    },
    headerRightSpacer: { width: 40 },
  
    container: { flex: 1, padding: 14 },
  
    card: {
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#ECECEC',
      shadowColor: '#000',
      shadowOpacity: 0.04,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 2,
    },
    cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    cardTitle: { fontSize: 15, fontWeight: '800', color: '#1A1A1A' },
  
    field: { marginTop: 10 },
    label: { fontSize: 12, fontWeight: '700', color: '#555', marginBottom: 6 },
  
    input: {
      borderWidth: 1,
      borderColor: '#E3E3E3',
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: Platform.OS === 'ios' ? 12 : 10,
      backgroundColor: '#FAFAFA',
      color: '#111',
    },
    textArea: { height: 110, textAlignVertical: 'top' },
  
    row2: { flexDirection: 'row', gap: 10, marginTop: 10 },
    col: { flex: 1 },
  
    linkBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: '#EFEFEF',
      borderWidth: 1,
      borderColor: '#E2E2E2',
    },
    linkText: { marginLeft: 6, fontWeight: '800', color: '#222', fontSize: 12 },
  
    muted: { marginTop: 10, color: '#777', fontSize: 12, fontWeight: '600' },
  
    chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: '#F2F2F2',
      borderWidth: 1,
      borderColor: '#E5E5E5',
      marginRight: 8,
      marginBottom: 8,
    },
    chipText: { fontWeight: '800', color: '#222', fontSize: 12 },
    chipBadge: {
      marginLeft: 8,
      backgroundColor: '#E0E0E0',
      borderRadius: 999,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    chipBadgeText: { fontWeight: '900', color: '#111', fontSize: 11 },
  
    courseList: { marginTop: 10, gap: 8 },
    courseItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 12,
      backgroundColor: '#F6F6F6',
      borderRadius: 14,
      borderWidth: 1,
      borderColor: '#EAEAEA',
    },
    courseName: { flex: 1, fontWeight: '800', color: '#222', marginRight: 10 },
    gradePill: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: '#E6E6E6',
      borderWidth: 1,
      borderColor: '#DADADA',
      minWidth: 44,
      alignItems: 'center',
    },
    gradePillText: { fontWeight: '900', color: '#111' },
  
    submitBtn: {
      backgroundColor: '#2F2F2F',
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#242424',
    },
    submitText: { color: '#FFF', fontWeight: '900', fontSize: 14, letterSpacing: 0.2 },
  
    // ✅ Modal Professional
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'flex-end',
    },
    modalSheet: {
      backgroundColor: '#FFF',
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      maxHeight: '88%',
      borderWidth: 1,
      borderColor: '#EAEAEA',
    },
    modalHeader: {
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#EEE',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    modalTitle: { fontSize: 14, fontWeight: '900', color: '#111' },
    modalCloseBtn: {
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F2F2F2',
      borderWidth: 1,
      borderColor: '#E6E6E6',
    },
    modalBody: { padding: 14 },
    modalLabel: { fontSize: 12, fontWeight: '800', color: '#555', marginBottom: 8 },
  
    modalRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    primarySmallBtn: {
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: '#2F2F2F',
    },
    primarySmallText: { color: '#FFF', fontWeight: '900', fontSize: 12 },
  
    listItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 12,
      borderRadius: 14,
      backgroundColor: '#FAFAFA',
      borderWidth: 1,
      borderColor: '#EAEAEA',
      marginBottom: 10,
    },
    listItemSelected: {
      backgroundColor: '#F1F1F1',
      borderColor: '#DDDDDD',
    },
    listLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    checkbox: {
      width: 26,
      height: 26,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: '#D6D6D6',
      backgroundColor: '#FFF',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    checkboxActive: { backgroundColor: '#DCDCDC', borderColor: '#CFCFCF' },
    listTitle: { fontWeight: '900', color: '#111', flexShrink: 1 },
    subText: { marginTop: 2, fontSize: 11, color: '#777', fontWeight: '600' },
  
    miniHint: { fontSize: 11, color: '#888', fontWeight: '700' },
  
    stepper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FFF',
      borderWidth: 1,
      borderColor: '#E1E1E1',
      borderRadius: 12,
      overflow: 'hidden',
    },
    stepBtn: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F3F3F3',
    },
    stepInput: {
      width: 44,
      height: 34,
      textAlign: 'center',
      fontWeight: '900',
      color: '#111',
    },
  
    gradeRow: { flexDirection: 'row', gap: 6, marginLeft: 10 },
    gradeBtn: {
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#DADADA',
      backgroundColor: '#FFF',
      minWidth: 34,
      alignItems: 'center',
    },
    gradeBtnActive: {
      backgroundColor: '#DCDCDC',
      borderColor: '#CFCFCF',
    },
    gradeText: { fontWeight: '900', color: '#333' },
    gradeTextActive: { color: '#111' },
  
});
