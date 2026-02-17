// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   Image,
//   Alert,
//   StyleSheet,
//   Modal,
//   FlatList,
//   KeyboardAvoidingView,
//   Platform,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useNavigation, useRoute } from "@react-navigation/native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import {
//   widthPercentageToDP as wp,
//   heightPercentageToDP as hp,
// } from "react-native-responsive-screen";
// import BASE_URL from "../../components/Config";

// // ✅ Reusable Navbar Component (unchanged)
// const Navbar = ({ navigation }) => {
//   const route = useRoute();
//   const icons = ["home", "work", "school"];
//   const labels = ["Home", "Internships", "Internees"];
//   const routes = ["CompanyHomeScreen", "PostInternship", "HiredStudents"];

//   return (
//     <View style={styles.navbar}>
//       {icons.map((icon, i) => {
//         const isActive = route.name === routes[i];
//         const handlePress = () => navigation.navigate(routes[i]);

//         return (
//           <TouchableOpacity key={i} style={styles.navItem} onPress={handlePress}>
//             <Icon name={icon} size={26} color={isActive ? "#007bff" : "#555"} />
//             <Text
//               style={[
//                 styles.navText,
//                 isActive && { color: "#007bff", fontWeight: "bold" },
//               ]}
//             >
//               {labels[i]}
//             </Text>
//           </TouchableOpacity>
//         );
//       })}
//     </View>
//   );
// };

// // ✅ Main Screen Component
// const PostInternshipScreen = () => {
//   const navigation = useNavigation();
//   const route = useRoute();

//   // const editingData = route.params?.internship || null;
//   const editingData = route.params?.editData || null;  // Change `internship` to `editData`

//   const isEditing = !!editingData;

//   const [companyLogo, setCompanyLogo] = useState(null);
//   const [jobType, setJobType] = useState(editingData?.job_type || "internship");
//   const [duration, setDuration] = useState(editingData?.estimated_duration_weeks?.toString() || "");
//   const [title, setTitle] = useState(editingData?.jobintern_title || "");
//   const [cgpa, setCgpa] = useState(editingData?.min_cgpa?.toString() || "");
//   const [semester, setSemester] = useState(editingData?.Required_Semester?.toString() || "");
//   const [location, setLocation] = useState(editingData?.job_location || "");
//   const [description, setDescription] = useState(editingData?.job_description || "");
//   const [deadline, setDeadline] = useState(editingData?.deadline || "");

//   const [selectedTech, setSelectedTech] = useState("");
//   const [requiredCount, setRequiredCount] = useState("");
//   const [framework, setFramework] = useState("");
//   const [selectedSkills, setSelectedSkills] = useState(editingData?.skills || []);

//   const [courses, setCourses] = useState([]);
//   const [selectedCourses, setSelectedCourses] = useState(editingData?.courses || []);
//   const [courseModalVisible, setCourseModalVisible] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [grade, setGrade] = useState("");

  

//   useEffect(() => {
//     fetchCompanyDetails();
//     fetchCourses();
//   }, []);

//   const fetchCompanyDetails = async () => {
//     try {
//       const companyId = await AsyncStorage.getItem("companyId");
//       if (!companyId) return;
//       const resp = await fetch(`${BASE_URL}/api/company/get-by-id/${companyId}`);
//       const data = await resp.json();
//       if (data && data.c_logo) setCompanyLogo(data.c_logo);
//     } catch (err) {
//       console.error("fetchCompanyDetails:", err);
//     }
//   };

//   const fetchCourses = async () => {
//     try {
//       const resp = await fetch(`${BASE_URL}/api/company/get-courses`);
//       const data = await resp.json();
//       if (Array.isArray(data)) setCourses(data);
//     } catch (err) {
//       Alert.alert("Error", "Failed to fetch courses");
//     }
//   };

//   const addSkill = () => {
//     if (!selectedTech || !requiredCount) {
//       Alert.alert("Validation", "Enter skill name and required count.");
//       return;
//     }
//     const exists = selectedSkills.find((s) => s.skill_name === selectedTech);
//     if (exists) {
//       Alert.alert("Duplicate", "Skill already added.");
//       return;
//     }
//     const newSkill = {
//       skill_name: selectedTech,
//       required_count: parseInt(requiredCount, 10),
//       language_or_framework: framework || selectedTech,
//     };
//     setSelectedSkills([...selectedSkills, newSkill]);
//     setSelectedTech("");
//     setRequiredCount("");
//     setFramework("");
//   };

//   const deleteSkill = (name) => {
//     setSelectedSkills(selectedSkills.filter((s) => s.skill_name !== name));
//   };

//   const totalInternees = selectedSkills.reduce(
//     (sum, s) => sum + (parseInt(s.required_count, 10) || 0),
//     0
//   );

//   const filteredCourses = courses.filter((c) =>
//     (c.Course_Desc || "").toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   // const addCourse = () => {
//   //   if (!selectedCourse || !grade) {
//   //     Alert.alert("Validation", "Select a course and enter grade");
//   //     return;
//   //   }
//   //   const exists = selectedCourses.find(
//   //     (c) => c.Course_No === selectedCourse.Course_No
//   //   );
//   //   if (exists) {
//   //     Alert.alert("Duplicate", "Course already added.");
//   //     return;
//   //   }
//   //   setSelectedCourses([
//   //     ...selectedCourses,
//   //     {
//   //       Course_No: selectedCourse.Course_No,
//   //       Course_Desc: selectedCourse.Course_Desc,
//   //       Required_Grade: grade,
//   //     },
//   //   ]);
//   //   setSelectedCourse(null);
//   //   setGrade("");
//   //   setCourseModalVisible(false);
//   //   setSearchTerm("");
//   // };

//   // After adding a course, clear the search term and close the modal
// const addCourse = () => {
//   if (!selectedCourse || !grade) {
//     Alert.alert("Validation", "Select a course and enter grade");
//     return;
//   }
//   const exists = selectedCourses.find(
//     (c) => c.Course_No === selectedCourse.Course_No
//   );
//   if (exists) {
//     Alert.alert("Duplicate", "Course already added.");
//     return;
//   }
//   setSelectedCourses([
//     ...selectedCourses,
//     {
//       Course_No: selectedCourse.Course_No,
//       Course_Desc: selectedCourse.Course_Desc,
//       Required_Grade: grade,
//     },
//   ]);
//   setSelectedCourse(null);
//   setGrade("");
//   setCourseModalVisible(false);  // Close the modal
//   setSearchTerm("");            // Clear search term
// };

//   const deleteCourse = (index) => {
//     const updated = [...selectedCourses];
//     updated.splice(index, 1);
//     setSelectedCourses(updated);
//   };

//   const handleSubmit = async () => {
//     if (!title || !description || !location || !deadline) {
//       Alert.alert(
//         "Validation",
//         "Please fill Title, Description, Location and Deadline."
//       );
//       return;
//     }
//     if (!selectedSkills.length) {
//       Alert.alert("Validation", "Add at least one skill requirement.");
//       return;
//     }

//     try {
//       const c_id = await AsyncStorage.getItem("companyId");
//       const payload = {
//         c_id: parseInt(c_id, 10),
//         jobintern_title: title,
//         job_description: description,
//         job_type: jobType,
//         job_location: location,
//         estimated_duration_weeks: duration ? parseInt(duration, 10) : null,
//         min_cgpa: cgpa ? parseFloat(cgpa) : 2.5,
//         Required_Semester: semester ? parseInt(semester, 10) : null,
//         deadline: deadline,
//         skills: selectedSkills,
//         courses: selectedCourses,
//       };

//       const url = isEditing
//         ? `${BASE_URL}/api/company/update-internship/${editingData.id}`
//         : `${BASE_URL}/api/company/post-internship`;

//       const res = await fetch(url, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const result = await res.json();

//       if (res.ok) {
//         Alert.alert(
//           "✅ Success",
//           isEditing
//             ? "Internship updated successfully"
//             : "Internship posted successfully (Pending Approval)"
//         );
//         if (!isEditing) {
//           setTitle("");
//           setDescription("");
//           setLocation("");
//           setDeadline("");
//           setDuration("");
//           setCgpa("");
//           setSemester("");
//           setSelectedSkills([]);
//           setSelectedCourses([]);
//         }
//       } else {
//         const msg = result?.message || result?.Message || JSON.stringify(result);
//         Alert.alert("❌ Failed", msg || "Server returned an error");
//       }
//     } catch (err) {
//       console.error("handleSubmit error:", err);
//       Alert.alert("Error", err.message || "Unknown error");
//     }
//   };

//   const RadioOption = ({ label, value, selected, onSelect }) => (
//     <TouchableOpacity
//       style={[styles.radioOption, selected && styles.radioOptionSelected]}
//       onPress={() => onSelect(value)}
//     >
//       <Text style={[styles.radioLabel, selected && styles.radioLabelSelected]}>
//         {label}
//       </Text>
//     </TouchableOpacity>
//   );

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back-ios" size={24} color="#333" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>
//           {isEditing ? "Edit Internship" : "Internship Posting"}
//         </Text>
//         {companyLogo ? (
//           <Image
//             source={{ uri: `${BASE_URL}/${companyLogo}` }}
//             style={styles.profileImage}
//           />
//         ) : (
//           <View style={styles.profilePlaceholder}>
//             <Text style={styles.profileInitial}>C</Text>
//           </View>
//         )}
//       </View>

//       <KeyboardAvoidingView
//         behavior={Platform.OS === "ios" ? "padding" : undefined}
//         style={{ flex: 1 }}
//       >
//         <ScrollView
//           contentContainerStyle={styles.container}
//           showsVerticalScrollIndicator={false}
//         >
//           {/* Job Type */}
//           <Text style={styles.sectionTitle}>🧾 Type</Text>
//           <View style={styles.row}>
//             <RadioOption
//               label="Internship"
//               value="internship"
//               selected={jobType === "internship"}
//               onSelect={setJobType}
//             />
//             {/* <RadioOption
//               label="Job"
//               value="job"
//               selected={jobType === "job"}
//               onSelect={setJobType}
//             /> */}
//           </View>

//           {/* Details */}
//           <Text style={styles.sectionTitle}>📋 Details</Text>
//           <View style={styles.card}>
//             <TextInput
//               style={styles.input}
//               placeholder="Title"
//               placeholderTextColor="#999"
//               value={title}
//               onChangeText={setTitle}
//             />
//             <TextInput
//               style={styles.input}
//               placeholder="Location"
//               placeholderTextColor="#999"
//               value={location}
//               onChangeText={setLocation}
//             />
//             {jobType === "internship" && (
//               <TextInput
//                 style={styles.input}
//                 placeholder="Duration (weeks)"
//                 placeholderTextColor="#999"
//                 keyboardType="numeric"
//                 value={duration}
//                 onChangeText={setDuration}
//               />
//             )}
//             <TextInput
//               style={styles.input}
//               placeholder="Deadline (YYYY-MM-DD)"
//               placeholderTextColor="#999"
//               value={deadline}
//               onChangeText={setDeadline}
//             />
//             <TextInput
//               style={[styles.input, { height: hp("12%") }]}
//               multiline
//               placeholder="Description"
//               placeholderTextColor="#999"
//               value={description}
//               onChangeText={setDescription}
//             />
//           </View>

//           {/* Academic Requirements */}
//           <Text style={styles.sectionTitle}>🎓 Academic Requirements</Text>
//           <View style={styles.card}>
//             <TouchableOpacity
//               style={styles.addBtn}
//               onPress={() => setCourseModalVisible(true)}
//             >
//               <Icon name="add" size={18} color="#fff" />
//               <Text style={styles.addBtnText}>Add Course</Text>
//             </TouchableOpacity>

//             {selectedCourses.map((c, i) => (
//               <View key={i} style={styles.skillCard}>
//                 <Text style={styles.skillText}>
//                   {c.Course_Desc} (Grade: {c.Required_Grade})
//                 </Text>
//                 <TouchableOpacity
//                   style={styles.deleteBtn}
//                   onPress={() => deleteCourse(i)}
//                 >
//                   <Icon name="delete" size={18} color="#fff" />
//                 </TouchableOpacity>
//               </View>
//             ))}

//             <TextInput
//               style={styles.input}
//               placeholder="Minimum CGPA (Default 2.5)"
//               placeholderTextColor="#999"
//               keyboardType="decimal-pad"
//               value={cgpa}
//               onChangeText={setCgpa}
//             />
//             <TextInput
//               style={styles.input}
//               placeholder="Required Semester (optional)"
//               placeholderTextColor="#999"
//               keyboardType="numeric"
//               value={semester}
//               onChangeText={setSemester}
//             />
//           </View>

//           {/* Skills */}
//           <Text style={styles.sectionTitle}>🧠 Required Skills</Text>
//           <View style={styles.card}>
//             <TextInput
//               style={styles.input}
//               placeholder="Skill / Technology"
//               placeholderTextColor="#999"
//               value={selectedTech}
//               onChangeText={setSelectedTech}
//             />
//             <TextInput
//               style={styles.input}
//               placeholder="Required Count"
//               placeholderTextColor="#999"
//               keyboardType="numeric"
//               value={requiredCount}
//               onChangeText={setRequiredCount}
//             />
//             <TextInput
//               style={styles.input}
//               placeholder="Framework / Language (optional)"
//               placeholderTextColor="#999"
//               value={framework}
//               onChangeText={setFramework}
//             />
//             <Text style={styles.totalText}>Total Internees: {totalInternees}</Text>
//             <TouchableOpacity style={styles.addBtn} onPress={addSkill}>
//               <Icon name="add" size={18} color="#fff" />
//               <Text style={styles.addBtnText}>Add Skill</Text>
//             </TouchableOpacity>

//             {selectedSkills.map((s, i) => (
//               <View key={i} style={styles.skillCard}>
//                 <Text style={styles.skillText}>
//                   {s.skill_name} ({s.required_count})
//                 </Text>
//                 <TouchableOpacity
//                   style={styles.deleteBtn}
//                   onPress={() => deleteSkill(s.skill_name)}
//                 >
//                   <Icon name="delete" size={18} color="#fff" />
//                 </TouchableOpacity>
//               </View>
//             ))}
//           </View>

//           <TouchableOpacity style={styles.postBtn} onPress={handleSubmit}>
//             <Text style={styles.postBtnText}>
//               {isEditing ? "Update Internship" : "Post Internship"}
//             </Text>
//           </TouchableOpacity>
//         </ScrollView>
//       </KeyboardAvoidingView>

//       {/* Bottom Navbar */}
//       <Navbar navigation={navigation} />

//       {/* Course Modal */}
//       <Modal visible={courseModalVisible} animationType="slide">
//         <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
//           <View
//             style={{ padding: 15, flexDirection: "row", alignItems: "center" }}
//           >
//             <TouchableOpacity
//               onPress={() => {
//                 setCourseModalVisible(false);
//                 setSearchTerm("");
//                 setSelectedCourse(null);
//               }}
//             >
//               <Icon name="arrow-back-ios" size={22} color="#007bff" />
//             </TouchableOpacity>
//             <Text style={{ fontSize: 18, fontWeight: "bold", marginLeft: 10 }}>
//               Select Course
//             </Text>
//           </View>

//           <TextInput
//             style={[styles.input, { margin: 10 }]}
//             placeholder="Search course..."
//             placeholderTextColor="#999"
//             value={searchTerm}
//             onChangeText={setSearchTerm}
//           />

//           <FlatList
//             data={filteredCourses}
//             keyExtractor={(item) => item.Course_No}
//             renderItem={({ item }) => (
//               <TouchableOpacity
//                 style={{
//                   padding: 12,
//                   borderBottomWidth: 1,
//                   borderColor: "#ddd",
//                   backgroundColor:
//                     selectedCourse?.Course_No === item.Course_No
//                       ? "#eaf3ff"
//                       : "#fff",
//                 }}
//                 onPress={() => setSelectedCourse(item)}
//               >
//                 <Text style={{ fontSize: 15, color: "#333" }}>
//                   {item.Course_Desc}
//                 </Text>
//                 <Text style={{ fontSize: 12, color: "#666" }}>
//                   {item.Course_No}
//                 </Text>
//               </TouchableOpacity>
//             )}
//           />

//           <View style={{ padding: 15 }}>
//             <TextInput
//               style={styles.input}
//               placeholder="Required Grade (A, B+...)"
//               placeholderTextColor="#999"
//               value={grade}
//               onChangeText={setGrade}
//             />
//             <TouchableOpacity style={styles.postBtn} onPress={addCourse}>
//               <Text style={styles.postBtnText}>Add Selected Course</Text>
//             </TouchableOpacity>
//           </View>
//         </SafeAreaView>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// export default PostInternshipScreen;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: "#fff" },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     padding: 15,
//     borderBottomWidth: 1,
//     borderColor: "#ddd",
//   },
//   headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
//   profileImage: { width: 40, height: 40, borderRadius: 20 },
//   profilePlaceholder: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#4AE9C8",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   profileInitial: { color: "#fff", fontWeight: "bold" },
//   container: { padding: 15, paddingBottom: 100 },
//   sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#007bff", marginTop: 15 },
//   card: { backgroundColor: "#f9f9f9", borderRadius: 10, padding: 10, marginTop: 5, elevation: 2 },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 8,
//     padding: 10,
//     marginVertical: 5,
//     fontSize: 14,
//     color: "#333",
//     backgroundColor: "#fff",
//   },
//   addBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#007bff",
//     padding: 10,
//     borderRadius: 8,
//     marginVertical: 5,
//     justifyContent: "center",
//   },
//   addBtnText: { color: "#fff", fontWeight: "bold", marginLeft: 5 },
//   postBtn: {
//     backgroundColor: "#28a745",
//     padding: 14,
//     borderRadius: 10,
//     alignItems: "center",
//     marginVertical: 15,
//   },
//   postBtnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
//   skillCard: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     padding: 10,
//     backgroundColor: "#007bff",
//     borderRadius: 8,
//     marginVertical: 3,
//   },
//   skillText: { color: "#fff", fontWeight: "bold" },
//   deleteBtn: { backgroundColor: "#dc3545", padding: 4, borderRadius: 5 },
//   totalText: { fontWeight: "bold", marginVertical: 5 },
//   row: { flexDirection: "row", alignItems: "center", marginVertical: 5 },
//   radioOption: {
//     flex: 1,
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 8,
//     padding: 10,
//     marginHorizontal: 5,
//     alignItems: "center",
//   },
//   radioOptionSelected: { borderColor: "#007bff", backgroundColor: "#eaf3ff" },
//   radioLabel: { color: "#333", fontWeight: "500" },
//   radioLabelSelected: { color: "#007bff", fontWeight: "bold" },
//   navbar: {
//     height: 60,
//     flexDirection: "row",
//     borderTopWidth: 1,
//     borderColor: "#ddd",
//     justifyContent: "space-around",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },
//   navItem: { alignItems: "center" },
//   navText: { fontSize: 12, color: "#555", marginTop: 2 },
// });




// // //////////////////////////////////////////////////////////////////////////////////////////////////////
// import React, { useEffect, useMemo, useState, useCallback } from 'react';
// import {
//   SafeAreaView,
//   View,
//   Text,
//   ScrollView,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   FlatList,
//   Modal,
//   Alert,
//   Platform,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { useFocusEffect } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import BASE_URL from '../../components/Config';

// const normalizeSkillName = (name) => (name || '').trim().toLowerCase();

// // ✅ Same navbar, but with active highlight
// const BottomNavbar = ({ navigation, activeRoute }) => {
//   const tabs = [
//     { icon: 'home', label: 'Home', route: 'CompanyHomeScreen' },
//     { icon: 'work', label: 'Internships', route: 'PostInternship' },
//     { icon: 'school', label: 'Internees', route: 'HiredStudents' },
//   ];

//   return (
//     <View style={navStyles.navWrap}>
//       {tabs.map((t) => {
//         const isActive = activeRoute === t.route;
//         return (
//           <TouchableOpacity
//             key={t.route}
//             style={[navStyles.tab, isActive && navStyles.tabActive]}
//             onPress={() => navigation.navigate(t.route)}
//             activeOpacity={0.85}
//           >
//             <View style={[navStyles.iconWrap, isActive && navStyles.iconWrapActive]}>
//               <Icon name={t.icon} size={22} color={isActive ? '#111' : '#666'} />
//             </View>
//             <Text style={[navStyles.label, isActive && navStyles.labelActive]}>{t.label}</Text>
//           </TouchableOpacity>
//         );
//       })}
//     </View>
//   );
// };

// const PostInternship = ({ route, navigation }) => {
//   const editData = route.params?.editData || null;

//   const [companyId, setCompanyId] = useState(null);

//   // --- Main Fields ---
//   const [title, setTitle] = useState('');
//   const [description, setDescription] = useState('');
//   const [location, setLocation] = useState('');
//   const [duration, setDuration] = useState('');
//   const [minCGPA, setMinCGPA] = useState('');
//   const [semester, setSemester] = useState('');
//   const [deadline, setDeadline] = useState('');

//   // --- Skills (Master union list) ---
//   const [allSkills, setAllSkills] = useState([]); // [{id, name, type}]
//   const [selectedSkills, setSelectedSkills] = useState([]); // [{skill_name, required_count}]
//   const [skillModal, setSkillModal] = useState(false);

//   const [newSkillName, setNewSkillName] = useState('');
//   const [newSkillType, setNewSkillType] = useState('tech'); // "skill" | "tech"

//   // --- Courses ---
//   const [allCourses, setAllCourses] = useState([]);
//   const [selectedCourses, setSelectedCourses] = useState([]);
//   const [courseModal, setCourseModal] = useState(false);
//   const GRADES = ['A', 'B', 'C', 'D'];

//   const loadCompanyId = useCallback(async () => {
//     try {
//       const stored = await AsyncStorage.getItem('companyId');
//       const parsed = stored ? parseInt(stored, 10) : null;

//       if (!parsed || Number.isNaN(parsed)) {
//         setCompanyId(null);
//         return;
//       }
//       setCompanyId(parsed);
//     } catch {
//       setCompanyId(null);
//     }
//   }, []);

//   // Quick lookup: selected by name
//   const selectedSkillMap = useMemo(() => {
//     const map = new Map();
//     selectedSkills.forEach((s) => map.set(normalizeSkillName(s.skill_name), s));
//     return map;
//   }, [selectedSkills]);

//   const fetchCourses = useCallback(async () => {
//     try {
//       const resp = await fetch(`${BASE_URL}/api/company/get-courses`);
//       const data = await resp.json();
//       setAllCourses(Array.isArray(data) ? data : []);
//     } catch {
//       Alert.alert('Error', 'Failed to fetch courses');
//     }
//   }, []);

//   // ✅ NEW: fetch master union list (skills + tech)
//   const fetchMasterSkillsTech = useCallback(async () => {
//     try {
//       const resp = await fetch(`${BASE_URL}/api/company/master/skills-tech`);
//       const data = await resp.json();
//       setAllSkills(Array.isArray(data) ? data : []);
//     } catch {
//       Alert.alert('Error', 'Failed to fetch skills/tech master list');
//     }
//   }, []);

//   useEffect(() => {
//     loadCompanyId();
//     fetchCourses();
//     fetchMasterSkillsTech();
//   }, [loadCompanyId, fetchCourses, fetchMasterSkillsTech]);

//   useFocusEffect(
//     useCallback(() => {
//       loadCompanyId();
//       fetchCourses();
//       fetchMasterSkillsTech();
//     }, [loadCompanyId, fetchCourses, fetchMasterSkillsTech])
//   );

//   // --- Load editData ---
//   useEffect(() => {
//     if (!editData) return;

//     setTitle(editData.jobintern_title || '');
//     setDescription(editData.job_description || '');
//     setLocation(editData.job_location || '');
//     setDuration(editData.estimated_duration_weeks?.toString() || '');
//     setMinCGPA(editData.min_cgpa?.toString() || '');
//     setSemester(editData.Required_Semester?.toString() || '');
//     setDeadline(editData.deadline ? editData.deadline.split('T')[0] : '');

//     // Prepopulate skills
//     setSelectedSkills(
//       (editData.Skills || []).map((s) => ({
//         skill_name: s.skill_name,
//         required_count: s.required_count || 1,
//       }))
//     );

//     // Prepopulate courses
//     setSelectedCourses(
//       (editData.CourseRequirements || []).map((c) => ({
//         Course_No: c.Course_No,
//         Course_Desc: c.Course_Desc,
//         Required_Grade: c.Required_Grade || '',
//       }))
//     );
//   }, [editData]);

//   // --- Toggle skill selection (name-based)
//   const toggleSkill = (item) => {
//     const name = item?.name || '';
//     const key = normalizeSkillName(name);

//     const exists = selectedSkillMap.has(key);
//     if (exists) {
//       setSelectedSkills((prev) => prev.filter((s) => normalizeSkillName(s.skill_name) !== key));
//     } else {
//       setSelectedSkills((prev) => [...prev, { skill_name: name, required_count: 1 }]);
//     }
//   };

//   // --- Update required_count (name-based) ---
//   const updateSkillCount = (skillName, value) => {
//     const key = normalizeSkillName(skillName);
//     const n = Math.max(1, parseInt(value || '1', 10) || 1);

//     setSelectedSkills((prev) =>
//       prev.map((s) =>
//         normalizeSkillName(s.skill_name) === key ? { ...s, required_count: n } : s
//       )
//     );
//   };

//   const incSkill = (skillName) => {
//     const key = normalizeSkillName(skillName);
//     setSelectedSkills((prev) =>
//       prev.map((s) =>
//         normalizeSkillName(s.skill_name) === key
//           ? { ...s, required_count: Math.max(1, (s.required_count || 1) + 1) }
//           : s
//       )
//     );
//   };

//   const decSkill = (skillName) => {
//     const key = normalizeSkillName(skillName);
//     setSelectedSkills((prev) =>
//       prev.map((s) =>
//         normalizeSkillName(s.skill_name) === key
//           ? { ...s, required_count: Math.max(1, (s.required_count || 1) - 1) }
//           : s
//       )
//     );
//   };

//   // ✅ Add new master item (skill or tech)
//   const addNewSkill = async () => {
//     const cleanName = (newSkillName || '').trim();
//     if (!cleanName) return;

//     if (!companyId) {
//       return Alert.alert('Error', 'Company session not found. Please login again.');
//     }

//     try {
//       const resp = await fetch(`${BASE_URL}/api/company/master/skills-tech/add`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ c_id: companyId, name: cleanName, type: newSkillType }),
//       });

//       const data = await resp.json();

//       if (data?.success) {
//         setAllSkills((prev) => {
//           const exists = prev.some((x) => x.type === data.type && x.id === data.id);
//           if (exists) return prev;
//           return [...prev, { id: data.id, name: data.name, type: data.type }];
//         });

//         // auto-select it
//         setSelectedSkills((prev) => {
//           const key = normalizeSkillName(data.name);
//           const exists = prev.some((s) => normalizeSkillName(s.skill_name) === key);
//           if (exists) return prev;
//           return [...prev, { skill_name: data.name, required_count: 1 }];
//         });

//         setNewSkillName('');
//       } else {
//         Alert.alert('Error', 'Failed to add item');
//       }
//     } catch {
//       Alert.alert('Error', 'Failed to add new item');
//     }
//   };

//   // --- Toggle course selection ---
//   const toggleCourse = (course) => {
//     const exists = selectedCourses.find((c) => c.Course_No === course.Course_No);
//     if (exists) setSelectedCourses(selectedCourses.filter((c) => c.Course_No !== course.Course_No));
//     else setSelectedCourses([...selectedCourses, { ...course, Required_Grade: '' }]);
//   };

//   const setCourseGrade = (courseNo, grade) => {
//     setSelectedCourses((prev) =>
//       prev.map((c) => (c.Course_No === courseNo ? { ...c, Required_Grade: grade } : c))
//     );
//   };

//   // --- Submit ---
//   const handleSubmit = async () => {
//     if (!companyId) {
//       return Alert.alert('Error', 'Company session not found. Please login again.');
//     }

//     if (!title || !description) return Alert.alert('Validation', 'Title & Description required');

//     for (let s of selectedSkills) {
//       if (!s.required_count || s.required_count < 1)
//         return Alert.alert('Validation', `Required count for "${s.skill_name}" must be ≥ 1`);
//     }

//     for (let c of selectedCourses) {
//       if (!c.Required_Grade)
//         return Alert.alert('Validation', `Grade for "${c.Course_Desc}" is required`);
//     }

//     const payload = {
//       c_id: companyId,
//       jobintern_title: title,
//       job_description: description,
//       job_location: location,
//       estimated_duration_weeks: parseInt(duration) || null,
//       min_cgpa: parseFloat(minCGPA) || null,
//       Required_Semester: parseInt(semester) || null,
//       deadline,
//       skills: selectedSkills.map((s) => ({
//         skill_name: s.skill_name,
//         required_count: s.required_count,
//         language_or_framework: '',
//       })),
//       courses: selectedCourses,
//       job_type: 'internship',
//     };

//     try {
//       const url = editData
//         ? `${BASE_URL}/api/company/update-internship/${editData.jobintern_id}`
//         : `${BASE_URL}/api/company/post-internship`;

//       const resp = await fetch(url, {
//         method: editData ? 'PUT' : 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(payload),
//       });

//       if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
//       await resp.json();

//       Alert.alert('Success', editData ? 'Internship updated' : 'Internship posted');
//       navigation.goBack();
//     } catch (err) {
//       Alert.alert('Error', err.message || 'Something went wrong');
//     }
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
//           <Icon name="arrow-back" size={22} color="#F2F2F2" />
//         </TouchableOpacity>

//         <Text style={styles.headerTitle}>{editData ? 'Edit Internship' : 'Post Internship'}</Text>

//         <View style={styles.headerRightSpacer} />
//       </View>

//       {/* Content */}
//       <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 110 }}>
//         {/* Main Card */}
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>Internship Details</Text>

//           <View style={styles.field}>
//             <Text style={styles.label}>Title</Text>
//             <TextInput
//               style={styles.input}
//               placeholder="e.g. React Native Intern"
//               value={title}
//               onChangeText={setTitle}
//             />
//           </View>

//           <View style={styles.field}>
//             <Text style={styles.label}>Description</Text>
//             <TextInput
//               style={[styles.input, styles.textArea]}
//               placeholder="Write responsibilities, requirements, and benefits..."
//               value={description}
//               onChangeText={setDescription}
//               multiline
//             />
//           </View>

//           <View style={styles.row2}>
//             <View style={styles.col}>
//               <Text style={styles.label}>Location</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="e.g. Rawalpindi / Remote"
//                 value={location}
//                 onChangeText={setLocation}
//               />
//             </View>
//             <View style={styles.col}>
//               <Text style={styles.label}>Duration (weeks)</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="e.g. 8"
//                 value={duration}
//                 onChangeText={setDuration}
//                 keyboardType="numeric"
//               />
//             </View>
//           </View>

//           <View style={styles.row2}>
//             <View style={styles.col}>
//               <Text style={styles.label}>Minimum CGPA</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="e.g. 2.5"
//                 value={minCGPA}
//                 onChangeText={setMinCGPA}
//                 keyboardType="numeric"
//               />
//             </View>
//             <View style={styles.col}>
//               <Text style={styles.label}>Required Semester</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="e.g. 5"
//                 value={semester}
//                 onChangeText={setSemester}
//                 keyboardType="numeric"
//               />
//             </View>
//           </View>

//           <View style={styles.field}>
//             <Text style={styles.label}>Deadline</Text>
//             <TextInput
//               style={styles.input}
//               placeholder="YYYY-MM-DD"
//               value={deadline}
//               onChangeText={setDeadline}
//             />
//           </View>
//         </View>

//         {/* Skills Card */}
//         <View style={styles.card}>
//           <View style={styles.cardHeaderRow}>
//             <Text style={styles.cardTitle}>Skills</Text>
//             <TouchableOpacity
//               style={styles.linkBtn}
//               onPress={() => setSkillModal(true)}
//               activeOpacity={0.85}
//             >
//               <Icon name="add" size={18} color="#222" />
//               <Text style={styles.linkText}>Manage</Text>
//             </TouchableOpacity>
//           </View>

//           {selectedSkills.length === 0 ? (
//             <Text style={styles.muted}>No skills selected yet.</Text>
//           ) : (
//             <View style={styles.chipsWrap}>
//               {selectedSkills.map((s) => (
//                 <View key={normalizeSkillName(s.skill_name)} style={styles.chip}>
//                   <Text style={styles.chipText}>{s.skill_name}</Text>
//                   <View style={styles.chipBadge}>
//                     <Text style={styles.chipBadgeText}>x{s.required_count}</Text>
//                   </View>
//                 </View>
//               ))}
//             </View>
//           )}
//         </View>

//         {/* Courses Card */}
//         <View style={styles.card}>
//           <View style={styles.cardHeaderRow}>
//             <Text style={styles.cardTitle}>Courses</Text>
//             <TouchableOpacity
//               style={styles.linkBtn}
//               onPress={() => setCourseModal(true)}
//               activeOpacity={0.85}
//             >
//               <Icon name="add" size={18} color="#222" />
//               <Text style={styles.linkText}>Manage</Text>
//             </TouchableOpacity>
//           </View>

//           {selectedCourses.length === 0 ? (
//             <Text style={styles.muted}>No course requirements selected.</Text>
//           ) : (
//             <View style={styles.courseList}>
//               {selectedCourses.map((c) => (
//                 <View key={c.Course_No} style={styles.courseItem}>
//                   <Text style={styles.courseName} numberOfLines={1}>
//                     {c.Course_Desc}
//                   </Text>
//                   <View style={styles.gradePill}>
//                     <Text style={styles.gradePillText}>{c.Required_Grade || '-'}</Text>
//                   </View>
//                 </View>
//               ))}
//             </View>
//           )}
//         </View>

//         {/* Submit */}
//         <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.9}>
//           <Text style={styles.submitText}>{editData ? 'Update Internship' : 'Post Internship'}</Text>
//         </TouchableOpacity>
//       </ScrollView>

//       {/* Bottom Navbar */}
//       <BottomNavbar navigation={navigation} activeRoute="PostInternship" />

//       {/* Skill Modal */}
//       <Modal
//         visible={skillModal}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setSkillModal(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalSheet}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Manage Skills</Text>
//               <TouchableOpacity
//                 onPress={() => setSkillModal(false)}
//                 style={styles.modalCloseBtn}
//                 activeOpacity={0.8}
//               >
//                 <Icon name="close" size={20} color="#222" />
//               </TouchableOpacity>
//             </View>

//             <View style={styles.modalBody}>
//               <Text style={styles.modalLabel}>Add new</Text>

//               <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
//                 <TouchableOpacity
//                   onPress={() => setNewSkillType('tech')}
//                   style={[styles.gradeBtn, newSkillType === 'tech' && styles.gradeBtnActive]}
//                   activeOpacity={0.85}
//                 >
//                   <Text style={[styles.gradeText, newSkillType === 'tech' && styles.gradeTextActive]}>
//                     Tech
//                   </Text>
//                 </TouchableOpacity>

//                 <TouchableOpacity
//                   onPress={() => setNewSkillType('skill')}
//                   style={[styles.gradeBtn, newSkillType === 'skill' && styles.gradeBtnActive]}
//                   activeOpacity={0.85}
//                 >
//                   <Text style={[styles.gradeText, newSkillType === 'skill' && styles.gradeTextActive]}>
//                     Skill
//                   </Text>
//                 </TouchableOpacity>
//               </View>

//               <View style={styles.modalRow}>
//                 <TextInput
//                   style={[styles.input, { flex: 1, marginVertical: 0 }]}
//                   placeholder="e.g. React, SQL, Figma..."
//                   value={newSkillName}
//                   onChangeText={setNewSkillName}
//                 />
//                 <TouchableOpacity style={styles.primarySmallBtn} onPress={addNewSkill} activeOpacity={0.9}>
//                   <Text style={styles.primarySmallText}>Add</Text>
//                 </TouchableOpacity>
//               </View>

//               <View style={{ height: 14 }} />

//               <Text style={styles.modalLabel}>Select skills and set count</Text>

//               <FlatList
//                 data={allSkills}
//                 keyExtractor={(item) => `${item.type}-${item.id}`}
//                 contentContainerStyle={{ paddingBottom: 10 }}
//                 renderItem={({ item }) => {
//                   const selected = selectedSkillMap.get(normalizeSkillName(item.name));
//                   const isSelected = !!selected;

//                   return (
//                     <View style={[styles.listItem, isSelected && styles.listItemSelected]}>
//                       <TouchableOpacity
//                         onPress={() => toggleSkill(item)}
//                         style={styles.listLeft}
//                         activeOpacity={0.85}
//                       >
//                         <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
//                           {isSelected ? <Icon name="check" size={16} color="#111" /> : null}
//                         </View>
//                         <View style={{ flex: 1 }}>
//                           <Text style={styles.listTitle}>{item.name}</Text>
//                           <Text style={styles.subText}>{item.type.toUpperCase()}</Text>
//                         </View>
//                       </TouchableOpacity>

//                       {isSelected ? (
//                         <View style={styles.stepper}>
//                           <TouchableOpacity
//                             onPress={() => decSkill(selected.skill_name)}
//                             style={styles.stepBtn}
//                             activeOpacity={0.85}
//                           >
//                             <Icon name="remove" size={16} color="#222" />
//                           </TouchableOpacity>

//                           <TextInput
//                             style={styles.stepInput}
//                             keyboardType="numeric"
//                             value={String(selected.required_count)}
//                             onChangeText={(v) => updateSkillCount(selected.skill_name, v)}
//                           />

//                           <TouchableOpacity
//                             onPress={() => incSkill(selected.skill_name)}
//                             style={styles.stepBtn}
//                             activeOpacity={0.85}
//                           >
//                             <Icon name="add" size={16} color="#222" />
//                           </TouchableOpacity>
//                         </View>
//                       ) : (
//                         <Text style={styles.miniHint}>Tap to select</Text>
//                       )}
//                     </View>
//                   );
//                 }}
//               />
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* Course Modal */}
//       <Modal
//         visible={courseModal}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setCourseModal(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalSheet}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Manage Courses</Text>
//               <TouchableOpacity
//                 onPress={() => setCourseModal(false)}
//                 style={styles.modalCloseBtn}
//                 activeOpacity={0.8}
//               >
//                 <Icon name="close" size={20} color="#222" />
//               </TouchableOpacity>
//             </View>

//             <View style={styles.modalBody}>
//               <Text style={styles.modalLabel}>Select courses and grade</Text>

//               <FlatList
//                 data={allCourses}
//                 keyExtractor={(item) => item.Course_No}
//                 contentContainerStyle={{ paddingBottom: 10 }}
//                 renderItem={({ item }) => {
//                   const selected = selectedCourses.find((c) => c.Course_No === item.Course_No);

//                   return (
//                     <View style={[styles.listItem, selected && styles.listItemSelected]}>
//                       <TouchableOpacity
//                         style={styles.listLeft}
//                         onPress={() => toggleCourse(item)}
//                         activeOpacity={0.85}
//                       >
//                         <View style={[styles.checkbox, selected && styles.checkboxActive]}>
//                           {selected ? <Icon name="check" size={16} color="#111" /> : null}
//                         </View>
//                         <View style={{ flex: 1 }}>
//                           <Text style={styles.listTitle} numberOfLines={1}>
//                             {item.Course_Desc}
//                           </Text>
//                           <Text style={styles.subText}>Course No: {item.Course_No}</Text>
//                         </View>
//                       </TouchableOpacity>

//                       {selected ? (
//                         <View style={styles.gradeRow}>
//                           {GRADES.map((g) => {
//                             const active = selected.Required_Grade === g;
//                             return (
//                               <TouchableOpacity
//                                 key={g}
//                                 onPress={() => setCourseGrade(selected.Course_No, g)}
//                                 style={[styles.gradeBtn, active && styles.gradeBtnActive]}
//                                 activeOpacity={0.85}
//                               >
//                                 <Text style={[styles.gradeText, active && styles.gradeTextActive]}>
//                                   {g}
//                                 </Text>
//                               </TouchableOpacity>
//                             );
//                           })}
//                         </View>
//                       ) : (
//                         <Text style={styles.miniHint}>Pick</Text>
//                       )}
//                     </View>
//                   );
//                 }}
//               />
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// export default PostInternship;

// // --- Navbar styles ---
// const navStyles = StyleSheet.create({
//   navWrap: {
//     position: 'absolute',
//     left: 12,
//     right: 12,
//     bottom: 12,
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//     borderRadius: 18,
//     paddingVertical: 10,
//     paddingHorizontal: 6,
//     shadowColor: '#000',
//     shadowOpacity: 0.08,
//     shadowRadius: 10,
//     shadowOffset: { width: 0, height: 6 },
//     elevation: 6,
//     borderWidth: 1,
//     borderColor: '#ECECEC',
//   },
//   tab: {
//     flex: 1,
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 6,
//     borderRadius: 14,
//   },
//   tabActive: {
//     backgroundColor: '#F1F1F1',
//   },
//   iconWrap: {
//     width: 34,
//     height: 34,
//     borderRadius: 12,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#F7F7F7',
//     borderWidth: 1,
//     borderColor: '#EEEEEE',
//   },
//   iconWrapActive: {
//     backgroundColor: '#E6E6E6',
//     borderColor: '#DDDDDD',
//   },
//   label: {
//     marginTop: 6,
//     fontSize: 12,
//     color: '#6B6B6B',
//     fontWeight: '600',
//   },
//   labelActive: {
//     color: '#111',
//   },
// });

// // --- Screen styles ---
// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#F4F4F4' },

//   // ✅ Grey Header
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#3A3A3A',
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#2F2F2F',
//   },
//   headerBtn: {
//     width: 40,
//     height: 40,
//     borderRadius: 12,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#4A4A4A',
//   },
//   headerTitle: {
//     flex: 1,
//     textAlign: 'center',
//     color: '#F2F2F2',
//     fontSize: 16,
//     fontWeight: '800',
//     letterSpacing: 0.2,
//   },
//   headerRightSpacer: { width: 40 },

//   container: { flex: 1, padding: 14 },

//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 16,
//     padding: 14,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: '#ECECEC',
//     shadowColor: '#000',
//     shadowOpacity: 0.04,
//     shadowRadius: 10,
//     shadowOffset: { width: 0, height: 6 },
//     elevation: 2,
//   },
//   cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
//   cardTitle: { fontSize: 15, fontWeight: '800', color: '#1A1A1A' },

//   field: { marginTop: 10 },
//   label: { fontSize: 12, fontWeight: '700', color: '#555', marginBottom: 6 },

//   input: {
//     borderWidth: 1,
//     borderColor: '#E3E3E3',
//     borderRadius: 12,
//     paddingHorizontal: 12,
//     paddingVertical: Platform.OS === 'ios' ? 12 : 10,
//     backgroundColor: '#FAFAFA',
//     color: '#111',
//   },
//   textArea: { height: 110, textAlignVertical: 'top' },

//   row2: { flexDirection: 'row', gap: 10, marginTop: 10 },
//   col: { flex: 1 },

//   linkBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     borderRadius: 12,
//     backgroundColor: '#EFEFEF',
//     borderWidth: 1,
//     borderColor: '#E2E2E2',
//   },
//   linkText: { marginLeft: 6, fontWeight: '800', color: '#222', fontSize: 12 },

//   muted: { marginTop: 10, color: '#777', fontSize: 12, fontWeight: '600' },

//   chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
//   chip: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     borderRadius: 999,
//     backgroundColor: '#F2F2F2',
//     borderWidth: 1,
//     borderColor: '#E5E5E5',
//     marginRight: 8,
//     marginBottom: 8,
//   },
//   chipText: { fontWeight: '800', color: '#222', fontSize: 12 },
//   chipBadge: {
//     marginLeft: 8,
//     backgroundColor: '#E0E0E0',
//     borderRadius: 999,
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//   },
//   chipBadgeText: { fontWeight: '900', color: '#111', fontSize: 11 },

//   courseList: { marginTop: 10, gap: 8 },
//   courseItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: 12,
//     backgroundColor: '#F6F6F6',
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: '#EAEAEA',
//   },
//   courseName: { flex: 1, fontWeight: '800', color: '#222', marginRight: 10 },
//   gradePill: {
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 999,
//     backgroundColor: '#E6E6E6',
//     borderWidth: 1,
//     borderColor: '#DADADA',
//     minWidth: 44,
//     alignItems: 'center',
//   },
//   gradePillText: { fontWeight: '900', color: '#111' },

//   submitBtn: {
//     backgroundColor: '#2F2F2F',
//     paddingVertical: 14,
//     borderRadius: 14,
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#242424',
//   },
//   submitText: { color: '#FFF', fontWeight: '900', fontSize: 14, letterSpacing: 0.2 },

//   // ✅ Modal Professional
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.45)',
//     justifyContent: 'flex-end',
//   },
//   modalSheet: {
//     backgroundColor: '#FFF',
//     borderTopLeftRadius: 18,
//     borderTopRightRadius: 18,
//     maxHeight: '88%',
//     borderWidth: 1,
//     borderColor: '#EAEAEA',
//   },
//   modalHeader: {
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#EEE',
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   modalTitle: { fontSize: 14, fontWeight: '900', color: '#111' },
//   modalCloseBtn: {
//     width: 36,
//     height: 36,
//     borderRadius: 12,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#F2F2F2',
//     borderWidth: 1,
//     borderColor: '#E6E6E6',
//   },
//   modalBody: { padding: 14 },
//   modalLabel: { fontSize: 12, fontWeight: '800', color: '#555', marginBottom: 8 },

//   modalRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
//   primarySmallBtn: {
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     borderRadius: 12,
//     backgroundColor: '#2F2F2F',
//   },
//   primarySmallText: { color: '#FFF', fontWeight: '900', fontSize: 12 },

//   listItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: 12,
//     borderRadius: 14,
//     backgroundColor: '#FAFAFA',
//     borderWidth: 1,
//     borderColor: '#EAEAEA',
//     marginBottom: 10,
//   },
//   listItemSelected: {
//     backgroundColor: '#F1F1F1',
//     borderColor: '#DDDDDD',
//   },
//   listLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
//   checkbox: {
//     width: 26,
//     height: 26,
//     borderRadius: 9,
//     borderWidth: 1,
//     borderColor: '#D6D6D6',
//     backgroundColor: '#FFF',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: 10,
//   },
//   checkboxActive: { backgroundColor: '#DCDCDC', borderColor: '#CFCFCF' },
//   listTitle: { fontWeight: '900', color: '#111', flexShrink: 1 },
//   subText: { marginTop: 2, fontSize: 11, color: '#777', fontWeight: '600' },

//   miniHint: { fontSize: 11, color: '#888', fontWeight: '700' },

//   stepper: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FFF',
//     borderWidth: 1,
//     borderColor: '#E1E1E1',
//     borderRadius: 12,
//     overflow: 'hidden',
//   },
//   stepBtn: {
//     width: 34,
//     height: 34,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#F3F3F3',
//   },
//   stepInput: {
//     width: 44,
//     height: 34,
//     textAlign: 'center',
//     fontWeight: '900',
//     color: '#111',
//   },

//   gradeRow: { flexDirection: 'row', gap: 6, marginLeft: 10 },
//   gradeBtn: {
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#DADADA',
//     backgroundColor: '#FFF',
//     minWidth: 34,
//     alignItems: 'center',
//   },
//   gradeBtnActive: {
//     backgroundColor: '#DCDCDC',
//     borderColor: '#CFCFCF',
//   },
//   gradeText: { fontWeight: '900', color: '#333' },
//   gradeTextActive: { color: '#111' },
// });


import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../../components/Config';

const normalizeSkillName = (name) => (name || '').trim().toLowerCase();

// ✅ Same navbar, but with active highlight
const BottomNavbar = ({ navigation, activeRoute }) => {
  const tabs = [
    { icon: 'home', label: 'Home', route: 'CompanyHomeScreen' },
    { icon: 'work', label: 'Internships', route: 'PostInternship' },
    { icon: 'school', label: 'Internees', route: 'HiredStudents' },
  ];

  return (
    <View style={navStyles.navWrap}>
      {tabs.map((t) => {
        const isActive = activeRoute === t.route;
        return (
          <TouchableOpacity
            key={t.route}
            style={[navStyles.tab, isActive && navStyles.tabActive]}
            onPress={() => navigation.navigate(t.route)}
            activeOpacity={0.85}
          >
            <View style={[navStyles.iconWrap, isActive && navStyles.iconWrapActive]}>
              <Icon name={t.icon} size={22} color={isActive ? '#111' : '#666'} />
            </View>
            <Text style={[navStyles.label, isActive && navStyles.labelActive]}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const PostInternship = ({ route, navigation }) => {
  const editData = route.params?.editData || null;

  const [companyId, setCompanyId] = useState(null);

  // --- Main Fields ---
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState('');
  const [minCGPA, setMinCGPA] = useState('');
  const [semester, setSemester] = useState('');
  const [deadline, setDeadline] = useState('');

  // --- Skills (DEDUPED master list) ---
  // Local shape: { name, type, skill_id, tech_id }
  const [allSkills, setAllSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]); // [{skill_name, required_count}]
  const [skillModal, setSkillModal] = useState(false);

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillType, setNewSkillType] = useState('tech'); // "skill" | "tech"

  // --- Courses ---
  const [allCourses, setAllCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [courseModal, setCourseModal] = useState(false);
  const GRADES = ['A', 'B', 'C', 'D'];

  const loadCompanyId = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('companyId');
      const parsed = stored ? parseInt(stored, 10) : null;

      if (!parsed || Number.isNaN(parsed)) {
        setCompanyId(null);
        return;
      }
      setCompanyId(parsed);
    } catch {
      setCompanyId(null);
    }
  }, []);

  // Quick lookup: selected by name
  const selectedSkillMap = useMemo(() => {
    const map = new Map();
    selectedSkills.forEach((s) => map.set(normalizeSkillName(s.skill_name), s));
    return map;
  }, [selectedSkills]);

  const fetchCourses = useCallback(async () => {
    try {
      const resp = await fetch(`${BASE_URL}/api/company/get-courses`);
      const data = await resp.json();
      setAllCourses(Array.isArray(data) ? data : []);
    } catch {
      Alert.alert('Error', 'Failed to fetch courses');
    }
  }, []);

  // ✅ FIX #1: fetch master DEDUPED list + map fields
  const fetchMasterSkillsTech = useCallback(async () => {
    try {
      const resp = await fetch(`${BASE_URL}/api/company/master/skills-tech`);
      const data = await resp.json();

      const mapped = (Array.isArray(data) ? data : [])
        .map((x) => ({
          name: x?.name ?? '',
          type: x?.type ?? 'tech', // "skill" | "tech" | "both"
          skill_id: x?.skill_id ?? null,
          tech_id: x?.tech_id ?? null,
        }))
        .filter((x) => x.name.trim().length > 0)
        .sort((a, b) => a.name.localeCompare(b.name));

      setAllSkills(mapped);
    } catch {
      Alert.alert('Error', 'Failed to fetch skills/tech master list');
    }
  }, []);

  useEffect(() => {
    loadCompanyId();
    fetchCourses();
    fetchMasterSkillsTech();
  }, [loadCompanyId, fetchCourses, fetchMasterSkillsTech]);

  useFocusEffect(
    useCallback(() => {
      loadCompanyId();
      fetchCourses();
      fetchMasterSkillsTech();
    }, [loadCompanyId, fetchCourses, fetchMasterSkillsTech])
  );

  // --- Load editData ---
  useEffect(() => {
    if (!editData) return;

    setTitle(editData.jobintern_title || '');
    setDescription(editData.job_description || '');
    setLocation(editData.job_location || '');
    setDuration(editData.estimated_duration_weeks?.toString() || '');
    setMinCGPA(editData.min_cgpa?.toString() || '');
    setSemester(editData.Required_Semester?.toString() || '');
    setDeadline(editData.deadline ? editData.deadline.split('T')[0] : '');

    // Prepopulate skills
    setSelectedSkills(
      (editData.Skills || []).map((s) => ({
        skill_name: s.skill_name,
        required_count: s.required_count || 1,
      }))
    );

    // Prepopulate courses
    setSelectedCourses(
      (editData.CourseRequirements || []).map((c) => ({
        Course_No: c.Course_No,
        Course_Desc: c.Course_Desc,
        Required_Grade: c.Required_Grade || '',
      }))
    );
  }, [editData]);

  // --- Toggle skill selection (name-based)
  const toggleSkill = (item) => {
    const name = item?.name || '';
    const key = normalizeSkillName(name);

    const exists = selectedSkillMap.has(key);
    if (exists) {
      setSelectedSkills((prev) => prev.filter((s) => normalizeSkillName(s.skill_name) !== key));
    } else {
      setSelectedSkills((prev) => [...prev, { skill_name: name, required_count: 1 }]);
    }
  };

  // --- Update required_count (name-based) ---
  const updateSkillCount = (skillName, value) => {
    const key = normalizeSkillName(skillName);
    const n = Math.max(1, parseInt(value || '1', 10) || 1);

    setSelectedSkills((prev) =>
      prev.map((s) =>
        normalizeSkillName(s.skill_name) === key ? { ...s, required_count: n } : s
      )
    );
  };

  const incSkill = (skillName) => {
    const key = normalizeSkillName(skillName);
    setSelectedSkills((prev) =>
      prev.map((s) =>
        normalizeSkillName(s.skill_name) === key
          ? { ...s, required_count: Math.max(1, (s.required_count || 1) + 1) }
          : s
      )
    );
  };

  const decSkill = (skillName) => {
    const key = normalizeSkillName(skillName);
    setSelectedSkills((prev) =>
      prev.map((s) =>
        normalizeSkillName(s.skill_name) === key
          ? { ...s, required_count: Math.max(1, (s.required_count || 1) - 1) }
          : s
      )
    );
  };

  // ✅ FIX #2 + #3: Add new master item (handles deduped list + updated response)
  const addNewSkill = async () => {
    const cleanName = (newSkillName || '').trim();
    if (!cleanName) return;

    if (!companyId) {
      return Alert.alert('Error', 'Company session not found. Please login again.');
    }

    try {
      const resp = await fetch(`${BASE_URL}/api/company/master/skills-tech/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ c_id: companyId, name: cleanName, type: newSkillType }),
      });

      const data = await resp.json();

      if (data?.success) {
        const newName = (data.name || cleanName).trim();
        const key = normalizeSkillName(newName);

        // Upsert into deduped list by NAME
        setAllSkills((prev) => {
          const exists = prev.some((x) => normalizeSkillName(x.name) === key);
          if (exists) return prev;

          const inserted = {
            name: newName,
            type: data.type || newSkillType, // could be "both"
            skill_id: data.skill_id ?? null,
            tech_id: data.tech_id ?? null,
          };

          return [...prev, inserted].sort((a, b) => a.name.localeCompare(b.name));
        });

        // auto-select it (name-based)
        setSelectedSkills((prev) => {
          const exists = prev.some((s) => normalizeSkillName(s.skill_name) === key);
          if (exists) return prev;
          return [...prev, { skill_name: newName, required_count: 1 }];
        });

        setNewSkillName('');
      } else {
        Alert.alert('Error', 'Failed to add item');
      }
    } catch {
      Alert.alert('Error', 'Failed to add new item');
    }
  };

  // --- Toggle course selection ---
  const toggleCourse = (course) => {
    const exists = selectedCourses.find((c) => c.Course_No === course.Course_No);
    if (exists) setSelectedCourses(selectedCourses.filter((c) => c.Course_No !== course.Course_No));
    else setSelectedCourses([...selectedCourses, { ...course, Required_Grade: '' }]);
  };

  const setCourseGrade = (courseNo, grade) => {
    setSelectedCourses((prev) =>
      prev.map((c) => (c.Course_No === courseNo ? { ...c, Required_Grade: grade } : c))
    );
  };

  // --- Submit ---
  const handleSubmit = async () => {
    if (!companyId) {
      return Alert.alert('Error', 'Company session not found. Please login again.');
    }

    if (!title || !description) return Alert.alert('Validation', 'Title & Description required');

    for (let s of selectedSkills) {
      if (!s.required_count || s.required_count < 1)
        return Alert.alert('Validation', `Required count for "${s.skill_name}" must be ≥ 1`);
    }

    for (let c of selectedCourses) {
      if (!c.Required_Grade)
        return Alert.alert('Validation', `Grade for "${c.Course_Desc}" is required`);
    }

    const payload = {
      c_id: companyId,
      jobintern_title: title,
      job_description: description,
      job_location: location,
      estimated_duration_weeks: parseInt(duration) || null,
      min_cgpa: parseFloat(minCGPA) || null,
      Required_Semester: parseInt(semester) || null,
      deadline,
      skills: selectedSkills.map((s) => ({
        skill_name: s.skill_name,
        required_count: s.required_count,
        language_or_framework: '',
      })),
      courses: selectedCourses,
      job_type: 'internship',
    };

    try {
      const url = editData
        ? `${BASE_URL}/api/company/update-internship/${editData.jobintern_id}`
        : `${BASE_URL}/api/company/post-internship`;

      const resp = await fetch(url, {
        method: editData ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      await resp.json();

      Alert.alert('Success', editData ? 'Internship updated' : 'Internship posted');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong');
    }
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <Icon name="arrow-back" size={22} color="#F2F2F2" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{editData ? 'Edit Internship' : 'Post Internship'}</Text>

        <View style={styles.headerRightSpacer} />
      </View>

      {/* Content */}
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 110 }}>
        {/* Main Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Internship Details</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. React Native Intern"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Write responsibilities, requirements, and benefits..."
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Rawalpindi / Remote"
                value={location}
                onChangeText={setLocation}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Duration (weeks)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 8"
                value={duration}
                onChangeText={setDuration}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.label}>Minimum CGPA</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 2.5"
                value={minCGPA}
                onChangeText={setMinCGPA}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Required Semester</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 5"
                value={semester}
                onChangeText={setSemester}
                keyboardType="numeric"
              />
            </View>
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
        </View>

        {/* Skills Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Skills</Text>
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => setSkillModal(true)}
              activeOpacity={0.85}
            >
              <Icon name="add" size={18} color="#222" />
              <Text style={styles.linkText}>Manage</Text>
            </TouchableOpacity>
          </View>

          {selectedSkills.length === 0 ? (
            <Text style={styles.muted}>No skills selected yet.</Text>
          ) : (
            <View style={styles.chipsWrap}>
              {selectedSkills.map((s) => (
                <View key={normalizeSkillName(s.skill_name)} style={styles.chip}>
                  <Text style={styles.chipText}>{s.skill_name}</Text>
                  <View style={styles.chipBadge}>
                    <Text style={styles.chipBadgeText}>x{s.required_count}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Courses Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Courses</Text>
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => setCourseModal(true)}
              activeOpacity={0.85}
            >
              <Icon name="add" size={18} color="#222" />
              <Text style={styles.linkText}>Manage</Text>
            </TouchableOpacity>
          </View>

          {selectedCourses.length === 0 ? (
            <Text style={styles.muted}>No course requirements selected.</Text>
          ) : (
            <View style={styles.courseList}>
              {selectedCourses.map((c) => (
                <View key={c.Course_No} style={styles.courseItem}>
                  <Text style={styles.courseName} numberOfLines={1}>
                    {c.Course_Desc}
                  </Text>
                  <View style={styles.gradePill}>
                    <Text style={styles.gradePillText}>{c.Required_Grade || '-'}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Submit */}
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.9}>
          <Text style={styles.submitText}>{editData ? 'Update Internship' : 'Post Internship'}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom Navbar */}
      <BottomNavbar navigation={navigation} activeRoute="PostInternship" />

      {/* Skill Modal */}
      <Modal
        visible={skillModal}
        transparent
        animationType="slide"
        onRequestClose={() => setSkillModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Manage Skills</Text>
              <TouchableOpacity
                onPress={() => setSkillModal(false)}
                style={styles.modalCloseBtn}
                activeOpacity={0.8}
              >
                <Icon name="close" size={20} color="#222" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalLabel}>Add new</Text>

              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                <TouchableOpacity
                  onPress={() => setNewSkillType('tech')}
                  style={[styles.gradeBtn, newSkillType === 'tech' && styles.gradeBtnActive]}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.gradeText, newSkillType === 'tech' && styles.gradeTextActive]}>
                    Tech
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setNewSkillType('skill')}
                  style={[styles.gradeBtn, newSkillType === 'skill' && styles.gradeBtnActive]}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.gradeText, newSkillType === 'skill' && styles.gradeTextActive]}>
                    Skill
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalRow}>
                <TextInput
                  style={[styles.input, { flex: 1, marginVertical: 0 }]}
                  placeholder="e.g. React, SQL, Figma..."
                  value={newSkillName}
                  onChangeText={setNewSkillName}
                />
                <TouchableOpacity style={styles.primarySmallBtn} onPress={addNewSkill} activeOpacity={0.9}>
                  <Text style={styles.primarySmallText}>Add</Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: 14 }} />

              <Text style={styles.modalLabel}>Select skills and set count</Text>

              <FlatList
                data={allSkills}
                // ✅ FIX: key by name (deduped list)
                keyExtractor={(item) => `m-${normalizeSkillName(item.name)}`}
                contentContainerStyle={{ paddingBottom: 10 }}
                renderItem={({ item }) => {
                  const selected = selectedSkillMap.get(normalizeSkillName(item.name));
                  const isSelected = !!selected;

                  return (
                    <View style={[styles.listItem, isSelected && styles.listItemSelected]}>
                      <TouchableOpacity
                        onPress={() => toggleSkill(item)}
                        style={styles.listLeft}
                        activeOpacity={0.85}
                      >
                        <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                          {isSelected ? <Icon name="check" size={16} color="#111" /> : null}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.listTitle}>{item.name}</Text>
                          <Text style={styles.subText}>{String(item.type || '').toUpperCase()}</Text>
                        </View>
                      </TouchableOpacity>

                      {isSelected ? (
                        <View style={styles.stepper}>
                          <TouchableOpacity
                            onPress={() => decSkill(selected.skill_name)}
                            style={styles.stepBtn}
                            activeOpacity={0.85}
                          >
                            <Icon name="remove" size={16} color="#222" />
                          </TouchableOpacity>

                          <TextInput
                            style={styles.stepInput}
                            keyboardType="numeric"
                            value={String(selected.required_count)}
                            onChangeText={(v) => updateSkillCount(selected.skill_name, v)}
                          />

                          <TouchableOpacity
                            onPress={() => incSkill(selected.skill_name)}
                            style={styles.stepBtn}
                            activeOpacity={0.85}
                          >
                            <Icon name="add" size={16} color="#222" />
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <Text style={styles.miniHint}>Tap to select</Text>
                      )}
                    </View>
                  );
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Course Modal */}
      <Modal
        visible={courseModal}
        transparent
        animationType="slide"
        onRequestClose={() => setCourseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Manage Courses</Text>
              <TouchableOpacity
                onPress={() => setCourseModal(false)}
                style={styles.modalCloseBtn}
                activeOpacity={0.8}
              >
                <Icon name="close" size={20} color="#222" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalLabel}>Select courses and grade</Text>

              <FlatList
                data={allCourses}
                keyExtractor={(item) => item.Course_No}
                contentContainerStyle={{ paddingBottom: 10 }}
                renderItem={({ item }) => {
                  const selected = selectedCourses.find((c) => c.Course_No === item.Course_No);

                  return (
                    <View style={[styles.listItem, selected && styles.listItemSelected]}>
                      <TouchableOpacity
                        style={styles.listLeft}
                        onPress={() => toggleCourse(item)}
                        activeOpacity={0.85}
                      >
                        <View style={[styles.checkbox, selected && styles.checkboxActive]}>
                          {selected ? <Icon name="check" size={16} color="#111" /> : null}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.listTitle} numberOfLines={1}>
                            {item.Course_Desc}
                          </Text>
                          <Text style={styles.subText}>Course No: {item.Course_No}</Text>
                        </View>
                      </TouchableOpacity>

                      {selected ? (
                        <View style={styles.gradeRow}>
                          {GRADES.map((g) => {
                            const active = selected.Required_Grade === g;
                            return (
                              <TouchableOpacity
                                key={g}
                                onPress={() => setCourseGrade(selected.Course_No, g)}
                                style={[styles.gradeBtn, active && styles.gradeBtnActive]}
                                activeOpacity={0.85}
                              >
                                <Text style={[styles.gradeText, active && styles.gradeTextActive]}>
                                  {g}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      ) : (
                        <Text style={styles.miniHint}>Pick</Text>
                      )}
                    </View>
                  );
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default PostInternship;

// --- Navbar styles ---
const navStyles = StyleSheet.create({
  navWrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 6,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    borderWidth: 1,
    borderColor: '#ECECEC',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 14,
  },
  tabActive: {
    backgroundColor: '#F1F1F1',
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  iconWrapActive: {
    backgroundColor: '#E6E6E6',
    borderColor: '#DDDDDD',
  },
  label: {
    marginTop: 6,
    fontSize: 12,
    color: '#6B6B6B',
    fontWeight: '600',
  },
  labelActive: {
    color: '#111',
  },
});

// --- Screen styles ---
const styles = StyleSheet.create({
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
