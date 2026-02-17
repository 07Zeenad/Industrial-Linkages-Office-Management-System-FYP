// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   StyleSheet,
//   Image,
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { Picker } from "@react-native-picker/picker";
// import BASE_URL from "../../components/Config";

// const StudentPortfolioUpdateScreen = ({ navigation }) => {
//   const [portfolio, setPortfolio] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [studentImage, setStudentImage] = useState(null);

//   const [skills, setSkills] = useState([]);
//   const [skillName, setSkillName] = useState("");
//   const [skillLevel, setSkillLevel] = useState("");
//   const [editSkillIndex, setEditSkillIndex] = useState(null);

//   const [techs, setTechs] = useState([]);
//   const [techName, setTechName] = useState("");
//   const [techLevel, setTechLevel] = useState("");
//   const [editTechIndex, setEditTechIndex] = useState(null);

//   const [projects, setProjects] = useState([]);
//   const [projTitle, setProjTitle] = useState("");
//   const [projDesc, setProjDesc] = useState("");
//   const [editProjIndex, setEditProjIndex] = useState(null);

//   const levelOptions = ["Beginner", "Intermediate", "Expert"];

//   useEffect(() => {
//     fetchPortfolio();
//   }, []);

//   // ✅ Fetch portfolio from backend
//   const fetchPortfolio = async () => {
//     try {
//       setLoading(true);
//       const regNo = await AsyncStorage.getItem("studentId");
//       if (!regNo) {
//         Alert.alert("Error", "Student RegNo not found. Please login again.");
//         navigation.replace("LoginScreen");
//         return;
//       }

//       const res = await fetch(`${BASE_URL}/api/student/getPortfolio/${regNo}`);
//       const data = await res.json();

//       if (res.ok) {
//         setPortfolio(data);
//         setStudentImage(data.s_profilepic);

//         setSkills(
//           (data.Skills || []).map((s) => ({
//             Id: s.id,
//             SkillName: s.skill_name,
//             SkillLevel: s.skill_level,
//           }))
//         );

//         setTechs(
//           (data.Technologies || []).map((t) => ({
//             Id: t.id, // Student_Technology table id
//             TechName: t.tech_name,
//             ExperienceLevel: t.tech_level,
//           }))
//         );

//         setProjects(
//           (data.Projects || []).map((p) => ({
//             Id: p.id,
//             Title: p.p_title,
//             Description: p.p_description,
//           }))
//         );
//       } else {
//         Alert.alert("Error", "Failed to load portfolio.");
//       }
//     } catch (err) {
//       console.log("Fetch error:", err);
//       Alert.alert("Error", "Could not fetch portfolio.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ✅ CRUD Functions (Skill / Tech / Project)
//   const addOrEditSkill = () => {
//     if (!skillName.trim() || !skillLevel.trim()) {
//       Alert.alert("Validation", "Enter skill name and level.");
//       return;
//     }
//     const newSkill = {
//       Id: editSkillIndex !== null ? skills[editSkillIndex]?.Id : null,
//       SkillName: skillName,
//       SkillLevel: skillLevel,
//     };
//     const updated = [...skills];
//     if (editSkillIndex !== null) updated[editSkillIndex] = newSkill;
//     else updated.push(newSkill);
//     setSkills(updated);
//     setSkillName("");
//     setSkillLevel("");
//     setEditSkillIndex(null);
//   };

//   const handleEditSkill = (item, index) => {
//     setSkillName(item.SkillName);
//     setSkillLevel(item.SkillLevel);
//     setEditSkillIndex(index);
//   };

//   const handleDeleteSkill = (index) => {
//     const updated = [...skills];
//     updated.splice(index, 1);
//     setSkills(updated);
//   };

//   const addOrEditTech = () => {
//     if (!techName.trim() || !techLevel.trim()) {
//       Alert.alert("Validation", "Enter technology and level.");
//       return;
//     }
//     const newTech = {
//       Id: editTechIndex !== null ? techs[editTechIndex]?.Id : null,
//       TechName: techName,
//       ExperienceLevel: techLevel,
//     };
//     const updated = [...techs];
//     if (editTechIndex !== null) updated[editTechIndex] = newTech;
//     else updated.push(newTech);
//     setTechs(updated);
//     setTechName("");
//     setTechLevel("");
//     setEditTechIndex(null);
//   };

//   const handleEditTech = (item, index) => {
//     setTechName(item.TechName);
//     setTechLevel(item.ExperienceLevel);
//     setEditTechIndex(index);
//   };

//   const handleDeleteTech = (index) => {
//     const updated = [...techs];
//     updated.splice(index, 1);
//     setTechs(updated);
//   };

//   const addOrEditProject = () => {
//     if (!projTitle.trim() || !projDesc.trim()) {
//       Alert.alert("Validation", "Enter project title and description.");
//       return;
//     }
//     const newProj = {
//       Id: editProjIndex !== null ? projects[editProjIndex]?.Id : null,
//       Title: projTitle,
//       Description: projDesc,
//     };
//     const updated = [...projects];
//     if (editProjIndex !== null) updated[editProjIndex] = newProj;
//     else updated.push(newProj);
//     setProjects(updated);
//     setProjTitle("");
//     setProjDesc("");
//     setEditProjIndex(null);
//   };

//   const handleEditProject = (item, index) => {
//     setProjTitle(item.Title);
//     setProjDesc(item.Description);
//     setEditProjIndex(index);
//   };

//   const handleDeleteProject = (index) => {
//     const updated = [...projects];
//     updated.splice(index, 1);
//     setProjects(updated);
//   };

//   // ✅ Update portfolio API
//   const handleUpdatePortfolio = async () => {
//     try {
//       setLoading(true);
//       const payload = {
//         RegNo: portfolio.Reg_No,
//         Skills: skills,
//         Projects: projects,
//         Technologies: techs,
//       };

//       console.log("📤 Sending payload:", payload);

//       const res = await fetch(`${BASE_URL}/api/student/updatePortfolio`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       if (res.ok) {
//         Alert.alert("✅ Success", "Portfolio updated successfully!");
//         fetchPortfolio();
//       } else {
//         Alert.alert("Error", "Failed to update portfolio.");
//       }
//     } catch (err) {
//       console.log("Update error:", err);
//       Alert.alert("Error", "Something went wrong while updating.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading)
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#4AE9C8" />
//         <Text style={{ marginTop: 10 }}>Loading portfolio...</Text>
//       </View>
//     );

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#000" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>My Portfolio</Text>
//         {studentImage ? (
//           <Image
//             source={{
//               uri: `${BASE_URL}${studentImage.startsWith("/") ? "" : "/"}${studentImage}`,
//             }}
//             style={styles.headerLogo}
//           />
//         ) : (
//           <View style={[styles.headerLogo, { backgroundColor: "#ccc" }]} />
//         )}
//       </View>

//       <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
//         {/* Student Info */}
//         <View style={styles.card}>
//           <Text style={styles.label}>Full Name</Text>
//           <Text style={styles.value}>{portfolio.FullName}</Text>

//           <Text style={styles.label}>Reg No</Text>
//           <Text style={styles.value}>{portfolio.Reg_No}</Text>

//           <Text style={styles.label}>Email</Text>
//           <Text style={styles.value}>{portfolio.s_email || "N/A"}</Text>

//           <Text style={styles.label}>Start Semester</Text>
//           <Text style={styles.value}>{portfolio.SemesterInfo?.StartSemester || "N/A"}</Text>

//           <Text style={styles.label}>Semester Number</Text>
//           <Text style={styles.value}>{portfolio.SemesterInfo?.SemesterNumber || "N/A"}</Text>

//           <Text style={styles.label}>CGPA</Text>
//           <Text style={styles.value}>{portfolio.CGPA || "N/A"}</Text>
//         </View>

//         {/* Skills */}
//         <Section title="Skills">
//           <InlineInput
//             placeholder1="Skill Name"
//             placeholder2="Level"
//             placeholderTextColor = 'black'
//             value1={skillName}
//             setValue1={setSkillName}
//             value2={skillLevel}
//             setValue2={setSkillLevel}
//             options={levelOptions}
//             onAdd={addOrEditSkill}
//           />
//           {skills.map((item, i) => (
//             <ListItem
//               key={i}
//               title={item.SkillName}
//               subtitle={item.SkillLevel}
//               onEdit={() => handleEditSkill(item, i)}
//               onDelete={() => handleDeleteSkill(i)}
//             />
//           ))}
//         </Section>

//         {/* Technologies */}
//         <Section title="Technologies">
//           <InlineInput
//             placeholder1="Technology"
//             placeholder2="Level"
//             value1={techName}
//             setValue1={setTechName}
//             value2={techLevel}
//             setValue2={setTechLevel}
//             options={levelOptions}
//             onAdd={addOrEditTech}
//           />
//           {techs.map((item, i) => (
//             <ListItem
//               key={i}
//               title={item.TechName}
//               subtitle={item.ExperienceLevel}
//               onEdit={() => handleEditTech(item, i)}
//               onDelete={() => handleDeleteTech(i)}
//             />
//           ))}
//         </Section>

//         {/* Projects */}
//         <Section title="Projects">
//           <InlineInputTwo
//             placeholder1="Title"
//             placeholder2="Description"
//             value1={projTitle}
//             setValue1={setProjTitle}
//             value2={projDesc}
//             setValue2={setProjDesc}
//             onAdd={addOrEditProject}
//           />
//           {projects.map((item, i) => (
//             <ListItem
//               key={i}
//               title={item.Title}
//               subtitle={item.Description}
//               onEdit={() => handleEditProject(item, i)}
//               onDelete={() => handleDeleteProject(i)}
//             />
//           ))}
//         </Section>

//         <TouchableOpacity style={styles.updateBtn} onPress={handleUpdatePortfolio}>
//           <Text style={styles.updateText}>Update Portfolio</Text>
//         </TouchableOpacity>
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// // ---------------- Helper Components ----------------
// const Section = ({ title, children }) => (
//   <View style={{ marginTop: 25 }}>
//     <Text style={styles.sectionTitle}>{title}</Text>
//     {children}
//   </View>
// );

// const InlineInput = ({ placeholder1, value1, setValue1, value2, setValue2, options, onAdd }) => (
//   <View style={styles.inlineRow}>
//     <TextInput
//       placeholder={placeholder1}
//       style={[styles.input, { flex: 1 }]}
//       value={value1}
//       onChangeText={setValue1}
//       placeholderTextColor="#999"
//     />
//     <View style={[styles.dropdown, { flex: 1 }]}>
//       <Picker selectedValue={value2} onValueChange={setValue2}>
//         <Picker.Item label="Select Level" value="" />
//         {options.map((opt, i) => (
//           <Picker.Item key={i} label={opt} value={opt} />
//         ))}
//       </Picker>
//     </View>
//     <TouchableOpacity style={styles.plusBtn} onPress={onAdd}>
//       <Icon name="add" size={26} color="#fff" />
//     </TouchableOpacity>
//   </View>
// );

// const InlineInputTwo = ({ placeholder1, value1, setValue1, placeholder2, value2, setValue2, onAdd }) => (
//   <View style={styles.inlineRow}>
//     <TextInput
//       placeholder={placeholder1}
//       style={[styles.input, { flex: 1 }]}
//       value={value1}
//       onChangeText={setValue1}
//       placeholderTextColor="#999"
//     />
//     <TextInput
//       placeholder={placeholder2}
//       style={[styles.input, { flex: 1 }]}
//       value={value2}
//       onChangeText={setValue2}
//       placeholderTextColor="#999"
//     />
//     <TouchableOpacity style={styles.plusBtn} onPress={onAdd}>
//       <Icon name="add" size={26} color="#fff" />
//     </TouchableOpacity>
//   </View>
// );

// const ListItem = ({ title, subtitle, onEdit, onDelete }) => (
//   <View style={styles.itemCard}>
//     <View>
//       <Text style={styles.itemTitle}>{title}</Text>
//       <Text style={styles.itemSubtitle}>{subtitle}</Text>
//     </View>
//     <View style={styles.iconRow}>
//       <TouchableOpacity onPress={onEdit}>
//         <Icon name="edit" size={22} color="#4AE9C8" />
//       </TouchableOpacity>
//       <TouchableOpacity onPress={onDelete}>
//         <Icon name="delete" size={22} color="red" style={{ marginLeft: 10 }} />
//       </TouchableOpacity>
//     </View>
//   </View>
// );

// export default StudentPortfolioUpdateScreen;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     backgroundColor: "#fff",
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     elevation: 2,
//   },
//   headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
//   headerLogo: {
//     width: 42,
//     height: 42,
//     borderRadius: 21,
//     borderWidth: 1,
//     borderColor: "#4AE9C8",
//   },
//   card: {
//     backgroundColor: "#fefefe",
//     borderRadius: 15,
//     padding: 16,
//     elevation: 2,
//     marginTop: 15,
//   },
//   label: { fontSize: 13, color: "#444", fontWeight: "600" },
//   value: { fontSize: 15, color: "#000", marginBottom: 8 },
//   sectionTitle: { fontSize: 18, fontWeight: "700", color: "#4AE9C8", marginBottom: 8 },
//   inlineRow: { flexDirection: "row", alignItems: "center", gap: 8 },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 10,
//     paddingHorizontal: 10,
//     paddingVertical: 10,
//     backgroundColor: "#f9f9f9",
//     color: "#000",
//   },
//   dropdown: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 10,
//     backgroundColor: "#f9f9f9",
//     justifyContent: "center",
//     height: 45,
//   },
//   plusBtn: {
//     backgroundColor: "#4AE9C8",
//     borderRadius: 10,
//     width: 45,
//     height: 45,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   itemCard: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fefefe",
//     borderRadius: 12,
//     padding: 12,
//     marginVertical: 6,
//     borderWidth: 1,
//     borderColor: "#e5e5e5",
//     elevation: 1,
//   },
//   itemTitle: { fontWeight: "600", color: "black", fontSize: 15 },
//   itemSubtitle: { color: "#666", fontSize: 13, marginTop: 2 },
//   iconRow: { flexDirection: "row", alignItems: "center" },
//   updateBtn: {
//     backgroundColor: "#4AE9C8",
//     paddingVertical: 15,
//     borderRadius: 15,
//     marginTop: 25,
//   },
//   updateText: { color: "#fff", textAlign: "center", fontSize: 16, fontWeight: "bold" },
// });

// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   StyleSheet,
//   Image,
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { Picker } from "@react-native-picker/picker";
// import BASE_URL from "../../components/Config";

// const StudentPortfolioUpdateScreen = ({ navigation }) => {
//   const [portfolio, setPortfolio] = useState({});
//   const [loading, setLoading] = useState(true);      // ✅ only initial load
//   const [updating, setUpdating] = useState(false);   // ✅ only update button
//   const [studentImage, setStudentImage] = useState(null);

//   const [skills, setSkills] = useState([]);
//   const [skillName, setSkillName] = useState("");
//   const [skillLevel, setSkillLevel] = useState("");
//   const [editSkillIndex, setEditSkillIndex] = useState(null);

//   const [techs, setTechs] = useState([]);
//   const [techName, setTechName] = useState("");
//   const [techLevel, setTechLevel] = useState("");
//   const [editTechIndex, setEditTechIndex] = useState(null);

//   const [projects, setProjects] = useState([]);
//   const [projTitle, setProjTitle] = useState("");
//   const [projDesc, setProjDesc] = useState("");
//   const [editProjIndex, setEditProjIndex] = useState(null);

//   const levelOptions = ["Beginner", "Intermediate", "Expert"];

//   useEffect(() => {
//     fetchPortfolio(true); // ✅ initial load with full-screen loader
//   }, []);

//   // ✅ Fetch portfolio from backend
//   // showScreenLoader: true => full screen loader
//   // showScreenLoader: false => silent refresh (no app-freeze feeling)
//   const fetchPortfolio = async (showScreenLoader = false) => {
//     try {
//       if (showScreenLoader) setLoading(true);

//       const regNo = await AsyncStorage.getItem("studentId");
//       if (!regNo) {
//         Alert.alert("Error", "Student RegNo not found. Please login again.");
//         navigation.replace("LoginScreen");
//         return;
//       }

//       const res = await fetch(`${BASE_URL}/api/student/getPortfolio/${regNo}`);

//       // ✅ avoid JSON crash if server sends html/text on error
//       const raw = await res.text();
//       let data = null;
//       try {
//         data = raw ? JSON.parse(raw) : null;
//       } catch {
//         data = null;
//       }

//       if (res.ok && data) {
//         setPortfolio(data);
//         setStudentImage(data.s_profilepic);

//         setSkills(
//           (data.Skills || []).map((s) => ({
//             Id: s.id,
//             SkillName: s.skill_name,
//             SkillLevel: s.skill_level,
//           }))
//         );

//         setTechs(
//           (data.Technologies || []).map((t) => ({
//             Id: t.id,
//             TechName: t.tech_name,
//             ExperienceLevel: t.tech_level,
//           }))
//         );

//         setProjects(
//           (data.Projects || []).map((p) => ({
//             Id: p.id,
//             Title: p.p_title,
//             Description: p.p_description,
//           }))
//         );
//       } else {
//         // ✅ only show alert on initial load (avoid annoying popup after update)
//         if (showScreenLoader) Alert.alert("Error", "Failed to load portfolio.");
//         console.log("Portfolio fetch failed:", res.status, raw);
//       }
//     } catch (err) {
//       console.log("Fetch error:", err);
//       if (showScreenLoader) Alert.alert("Error", "Could not fetch portfolio.");
//     } finally {
//       if (showScreenLoader) setLoading(false);
//     }
//   };

//   // ✅ CRUD Functions (Skill / Tech / Project)
//   const addOrEditSkill = () => {
//     if (!skillName.trim() || !skillLevel.trim()) {
//       Alert.alert("Validation", "Enter skill name and level.");
//       return;
//     }
//     const newSkill = {
//       Id: editSkillIndex !== null ? skills[editSkillIndex]?.Id : null,
//       SkillName: skillName,
//       SkillLevel: skillLevel,
//     };
//     const updated = [...skills];
//     if (editSkillIndex !== null) updated[editSkillIndex] = newSkill;
//     else updated.push(newSkill);
//     setSkills(updated);
//     setSkillName("");
//     setSkillLevel("");
//     setEditSkillIndex(null);
//   };

//   const handleEditSkill = (item, index) => {
//     setSkillName(item.SkillName);
//     setSkillLevel(item.SkillLevel);
//     setEditSkillIndex(index);
//   };

//   const handleDeleteSkill = (index) => {
//     const updated = [...skills];
//     updated.splice(index, 1);
//     setSkills(updated);
//   };

//   const addOrEditTech = () => {
//     if (!techName.trim() || !techLevel.trim()) {
//       Alert.alert("Validation", "Enter technology and level.");
//       return;
//     }
//     const newTech = {
//       Id: editTechIndex !== null ? techs[editTechIndex]?.Id : null,
//       TechName: techName,
//       ExperienceLevel: techLevel,
//     };
//     const updated = [...techs];
//     if (editTechIndex !== null) updated[editTechIndex] = newTech;
//     else updated.push(newTech);
//     setTechs(updated);
//     setTechName("");
//     setTechLevel("");
//     setEditTechIndex(null);
//   };

//   const handleEditTech = (item, index) => {
//     setTechName(item.TechName);
//     setTechLevel(item.ExperienceLevel);
//     setEditTechIndex(index);
//   };

//   const handleDeleteTech = (index) => {
//     const updated = [...techs];
//     updated.splice(index, 1);
//     setTechs(updated);
//   };

//   const addOrEditProject = () => {
//     if (!projTitle.trim() || !projDesc.trim()) {
//       Alert.alert("Validation", "Enter project title and description.");
//       return;
//     }
//     const newProj = {
//       Id: editProjIndex !== null ? projects[editProjIndex]?.Id : null,
//       Title: projTitle,
//       Description: projDesc,
//     };
//     const updated = [...projects];
//     if (editProjIndex !== null) updated[editProjIndex] = newProj;
//     else updated.push(newProj);
//     setProjects(updated);
//     setProjTitle("");
//     setProjDesc("");
//     setEditProjIndex(null);
//   };

//   const handleEditProject = (item, index) => {
//     setProjTitle(item.Title);
//     setProjDesc(item.Description);
//     setEditProjIndex(index);
//   };

//   const handleDeleteProject = (index) => {
//     const updated = [...projects];
//     updated.splice(index, 1);
//     setProjects(updated);
//   };

//   // ✅ Update portfolio API (FIXED)
//   const handleUpdatePortfolio = async () => {
//     if (updating) return; // ✅ prevent double tap

//     try {
//       setUpdating(true);

//       const payload = {
//         RegNo: portfolio.Reg_No,
//         Skills: skills,
//         Projects: projects,
//         Technologies: techs,
//       };

//       console.log("📤 Sending payload:", payload);

//       const res = await fetch(`${BASE_URL}/api/student/updatePortfolio`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const raw = await res.text();
//       let msg = raw;

//       try {
//         const j = raw ? JSON.parse(raw) : null;
//         msg = j?.message || j?.error || raw;
//       } catch {
//         // keep raw
//       }

//       if (res.ok) {
//         Alert.alert("✅ Success", "Portfolio updated successfully!");

//         // ✅ silent refresh (no full-screen loader)
//         await fetchPortfolio(false);
//       } else {
//         Alert.alert("Error", msg || "Failed to update portfolio.");
//       }
//     } catch (err) {
//       console.log("Update error:", err);
//       Alert.alert("Error", "Something went wrong while updating.");
//     } finally {
//       setUpdating(false);
//     }
//   };

//   if (loading)
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#4AE9C8" />
//         <Text style={{ marginTop: 10 }}>Loading portfolio...</Text>
//       </View>
//     );

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#000" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>My Portfolio</Text>
//         {studentImage ? (
//           <Image
//             source={{
//               uri: `${BASE_URL}${studentImage.startsWith("/") ? "" : "/"}${studentImage}`,
//             }}
//             style={styles.headerLogo}
//           />
//         ) : (
//           <View style={[styles.headerLogo, { backgroundColor: "#ccc" }]} />
//         )}
//       </View>

//       <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
//         {/* Student Info */}
//         <View style={styles.card}>
//           <Text style={styles.label}>Full Name</Text>
//           <Text style={styles.value}>{portfolio.FullName}</Text>

//           <Text style={styles.label}>Reg No</Text>
//           <Text style={styles.value}>{portfolio.Reg_No}</Text>

//           <Text style={styles.label}>Email</Text>
//           <Text style={styles.value}>{portfolio.s_email || "N/A"}</Text>

//           <Text style={styles.label}>Start Semester</Text>
//           <Text style={styles.value}>{portfolio.SemesterInfo?.StartSemester || "N/A"}</Text>

//           <Text style={styles.label}>Semester Number</Text>
//           <Text style={styles.value}>{portfolio.SemesterInfo?.SemesterNumber || "N/A"}</Text>

//           <Text style={styles.label}>CGPA</Text>
//           <Text style={styles.value}>{portfolio.CGPA || "N/A"}</Text>
//         </View>

//         {/* Skills */}
//         <Section title="Skills">
//           <InlineInput
//             placeholder1="Skill Name"
//             placeholder2="Level"
//             placeholderTextColor="black"
//             value1={skillName}
//             setValue1={setSkillName}
//             value2={skillLevel}
//             setValue2={setSkillLevel}
//             options={levelOptions}
//             onAdd={addOrEditSkill}
//           />
//           {skills.map((item, i) => (
//             <ListItem
//               key={i}
//               title={item.SkillName}
//               subtitle={item.SkillLevel}
//               onEdit={() => handleEditSkill(item, i)}
//               onDelete={() => handleDeleteSkill(i)}
//             />
//           ))}
//         </Section>

//         {/* Technologies */}
//         <Section title="Technologies">
//           <InlineInput
//             placeholder1="Technology"
//             placeholder2="Level"
//             value1={techName}
//             setValue1={setTechName}
//             value2={techLevel}
//             setValue2={setTechLevel}
//             options={levelOptions}
//             onAdd={addOrEditTech}
//           />
//           {techs.map((item, i) => (
//             <ListItem
//               key={i}
//               title={item.TechName}
//               subtitle={item.ExperienceLevel}
//               onEdit={() => handleEditTech(item, i)}
//               onDelete={() => handleDeleteTech(i)}
//             />
//           ))}
//         </Section>

//         {/* Projects */}
//         <Section title="Projects">
//           <InlineInputTwo
//             placeholder1="Title"
//             placeholder2="Description"
//             value1={projTitle}
//             setValue1={setProjTitle}
//             value2={projDesc}
//             setValue2={setProjDesc}
//             onAdd={addOrEditProject}
//           />
//           {projects.map((item, i) => (
//             <ListItem
//               key={i}
//               title={item.Title}
//               subtitle={item.Description}
//               onEdit={() => handleEditProject(item, i)}
//               onDelete={() => handleDeleteProject(i)}
//             />
//           ))}
//         </Section>

//         {/* ✅ Button shows small loader, screen doesn't freeze */}
//         <TouchableOpacity
//           style={[styles.updateBtn, updating && { opacity: 0.7 }]}
//           onPress={handleUpdatePortfolio}
//           disabled={updating}
//         >
//           {updating ? (
//             <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
//               <ActivityIndicator size="small" color="#fff" />
//               <Text style={[styles.updateText, { marginLeft: 10 }]}>Updating...</Text>
//             </View>
//           ) : (
//             <Text style={styles.updateText}>Update Portfolio</Text>
//           )}
//         </TouchableOpacity>
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// // ---------------- Helper Components ----------------
// const Section = ({ title, children }) => (
//   <View style={{ marginTop: 25 }}>
//     <Text style={styles.sectionTitle}>{title}</Text>
//     {children}
//   </View>
// );

// const InlineInput = ({ placeholder1, value1, setValue1, value2, setValue2, options, onAdd }) => (
//   <View style={styles.inlineRow}>
//     <TextInput
//       placeholder={placeholder1}
//       style={[styles.input, { flex: 1 }]}
//       value={value1}
//       onChangeText={setValue1}
//       placeholderTextColor="#999"
//     />
//     <View style={[styles.dropdown, { flex: 1 }]}>
//       <Picker selectedValue={value2} onValueChange={setValue2}>
//         <Picker.Item label="Select Level" value="" />
//         {options.map((opt, i) => (
//           <Picker.Item key={i} label={opt} value={opt} />
//         ))}
//       </Picker>
//     </View>
//     <TouchableOpacity style={styles.plusBtn} onPress={onAdd}>
//       <Icon name="add" size={26} color="#fff" />
//     </TouchableOpacity>
//   </View>
// );

// const InlineInputTwo = ({ placeholder1, value1, setValue1, placeholder2, value2, setValue2, onAdd }) => (
//   <View style={styles.inlineRow}>
//     <TextInput
//       placeholder={placeholder1}
//       style={[styles.input, { flex: 1 }]}
//       value={value1}
//       onChangeText={setValue1}
//       placeholderTextColor="#999"
//     />
//     <TextInput
//       placeholder={placeholder2}
//       style={[styles.input, { flex: 1 }]}
//       value={value2}
//       onChangeText={setValue2}
//       placeholderTextColor="#999"
//     />
//     <TouchableOpacity style={styles.plusBtn} onPress={onAdd}>
//       <Icon name="add" size={26} color="#fff" />
//     </TouchableOpacity>
//   </View>
// );

// const ListItem = ({ title, subtitle, onEdit, onDelete }) => (
//   <View style={styles.itemCard}>
//     <View>
//       <Text style={styles.itemTitle}>{title}</Text>
//       <Text style={styles.itemSubtitle}>{subtitle}</Text>
//     </View>
//     <View style={styles.iconRow}>
//       <TouchableOpacity onPress={onEdit}>
//         <Icon name="edit" size={22} color="#4AE9C8" />
//       </TouchableOpacity>
//       <TouchableOpacity onPress={onDelete}>
//         <Icon name="delete" size={22} color="red" style={{ marginLeft: 10 }} />
//       </TouchableOpacity>
//     </View>
//   </View>
// );

// export default StudentPortfolioUpdateScreen;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     backgroundColor: "#fff",
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     elevation: 2,
//   },
//   headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
//   headerLogo: {
//     width: 42,
//     height: 42,
//     borderRadius: 21,
//     borderWidth: 1,
//     borderColor: "#4AE9C8",
//   },
//   card: {
//     backgroundColor: "#fefefe",
//     borderRadius: 15,
//     padding: 16,
//     elevation: 2,
//     marginTop: 15,
//   },
//   label: { fontSize: 13, color: "#444", fontWeight: "600" },
//   value: { fontSize: 15, color: "#000", marginBottom: 8 },
//   sectionTitle: { fontSize: 18, fontWeight: "700", color: "#4AE9C8", marginBottom: 8 },
//   inlineRow: { flexDirection: "row", alignItems: "center", gap: 8 },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 10,
//     paddingHorizontal: 10,
//     paddingVertical: 10,
//     backgroundColor: "#f9f9f9",
//     color: "#000",
//   },
//   dropdown: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 10,
//     backgroundColor: "#f9f9f9",
//     justifyContent: "center",
//     height: 45,
//   },
//   plusBtn: {
//     backgroundColor: "#4AE9C8",
//     borderRadius: 10,
//     width: 45,
//     height: 45,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   itemCard: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fefefe",
//     borderRadius: 12,
//     padding: 12,
//     marginVertical: 6,
//     borderWidth: 1,
//     borderColor: "#e5e5e5",
//     elevation: 1,
//   },
//   itemTitle: { fontWeight: "600", color: "black", fontSize: 15 },
//   itemSubtitle: { color: "#666", fontSize: 13, marginTop: 2 },
//   iconRow: { flexDirection: "row", alignItems: "center" },
//   updateBtn: {
//     backgroundColor: "#4AE9C8",
//     paddingVertical: 15,
//     borderRadius: 15,
//     marginTop: 25,
//   },
//   updateText: { color: "#fff", textAlign: "center", fontSize: 16, fontWeight: "bold" },
// });

// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   StyleSheet,
//   Image,
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { Picker } from "@react-native-picker/picker";
// import BASE_URL from "../../components/Config";

// const StudentPortfolioUpdateScreen = ({ navigation }) => {
//   const [loading, setLoading] = useState(true);
//   const [updating, setUpdating] = useState(false);

//   const [portfolio, setPortfolio] = useState({});
//   const [studentImage, setStudentImage] = useState(null);

//   const [skills, setSkills] = useState([]);
//   const [allSkills, setAllSkills] = useState([]);
//   const [selectedSkill, setSelectedSkill] = useState("");
//   const [skillLevel, setSkillLevel] = useState("");
//   const [editSkillIndex, setEditSkillIndex] = useState(null);

//   const [techs, setTechs] = useState([]);
//   const [allTechs, setAllTechs] = useState([]);
//   const [selectedTech, setSelectedTech] = useState("");
//   const [techLevel, setTechLevel] = useState("");
//   const [editTechIndex, setEditTechIndex] = useState(null);

//   const levelOptions = ["Beginner", "Intermediate", "Expert"];

//   useEffect(() => {
//     fetchAllData();
//   }, []);

//   // ------------------- INITIAL FETCH -------------------
//   const fetchAllData = async () => {
//     try {
//       setLoading(true);
//       const regNo = await AsyncStorage.getItem("studentId");
//       if (!regNo) {
//         Alert.alert("Error", "Student not logged in");
//         navigation.replace("LoginScreen");
//         return;
//       }

//       // Fetch portfolio
//       const portRes = await fetch(`${BASE_URL}/api/student/getPortfolio/${regNo}`);
//       const portData = await portRes.json();
//       setPortfolio(portData);
//       setStudentImage(portData.s_profilepic);

//       // Load student skills
//       setSkills(
//         (portData.Skills || []).map((s) => ({
//           Id: s.id,
//           SkillId: s.skill_id,
//           SkillName: s.skill_name,
//           SkillLevel: s.skill_level,
//         }))
//       );

//       // Load student technologies
//       setTechs(
//         (portData.Technologies || []).map((t) => ({
//           Id: t.id,
//           TechId: t.tech_id,
//           TechName: t.tech_name,
//           TechLevel: t.tech_level,
//         }))
//       );

//       // Fetch all available skills
//       const skillRes = await fetch(`${BASE_URL}/api/student/api/skills`);
//       const skillList = await skillRes.json();
//       setAllSkills(skillList);

//       // Fetch all available technologies
//       const techRes = await fetch(`${BASE_URL}/api/student/technology/get-all`);
//       const techList = await techRes.json();
//       setAllTechs(techList);
//     } catch (err) {
//       console.log("Fetch error:", err);
//       Alert.alert("Error", "Failed to load portfolio.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ------------------- SKILL CRUD -------------------
//   const addOrEditSkill = async () => {
//     if (!selectedSkill || !skillLevel) return Alert.alert("Validation", "Select skill and level.");

//     const payload = {
//       Reg_No: portfolio.Reg_No,
//       skill_id: selectedSkill,
//       skill_level: skillLevel,
//     };

//     try {
//       if (editSkillIndex !== null) {
//         // Edit skill
//         const skillId = skills[editSkillIndex].Id;
//         const res = await fetch(`${BASE_URL}/api/student/skills/${skillId}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         });
//         if (!res.ok) throw new Error("Could not update skill");
//       } else {
//         // Add skill
//         const res = await fetch(`${BASE_URL}/api/student/skills/add`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         });
//         if (!res.ok) throw new Error("Could not add skill");
//       }
//       setSelectedSkill("");
//       setSkillLevel("");
//       setEditSkillIndex(null);
//       fetchAllData();
//     } catch (err) {
//       Alert.alert("Error", err.message);
//     }
//   };

//   const editSkill = (item, index) => {
//     setSelectedSkill(item.SkillId);
//     setSkillLevel(item.SkillLevel);
//     setEditSkillIndex(index);
//   };

//   const deleteSkill = async (id) => {
//     try {
//       const res = await fetch(`${BASE_URL}/api/student/skills/${id}`, { method: "DELETE" });
//       if (!res.ok) throw new Error("Could not delete skill");
//       fetchAllData();
//     } catch (err) {
//       Alert.alert("Error", err.message);
//     }
//   };

//   // ------------------- TECHNOLOGY CRUD -------------------
//   const addOrEditTech = async () => {
//     if (!selectedTech || !techLevel) return Alert.alert("Validation", "Select technology and level.");
//     const payload = { Reg_No: portfolio.Reg_No, tech_id: selectedTech, tech_level: techLevel };
//     try {
//       if (editTechIndex !== null) {
//         const techId = techs[editTechIndex].Id;
//         const res = await fetch(`${BASE_URL}/api/student/technology/${techId}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         });
//         if (!res.ok) throw new Error("Could not update technology");
//       } else {
//         const res = await fetch(`${BASE_URL}/api/student/add-technology`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         });
//         if (!res.ok) throw new Error("Could not add technology");
//       }
//       setSelectedTech("");
//       setTechLevel("");
//       setEditTechIndex(null);
//       fetchAllData();
//     } catch (err) {
//       Alert.alert("Error", err.message);
//     }
//   };

//   const editTech = (item, index) => {
//     setSelectedTech(item.TechId);
//     setTechLevel(item.TechLevel);
//     setEditTechIndex(index);
//   };

//   const deleteTech = async (id) => {
//     try {
//       const res = await fetch(`${BASE_URL}/api/student/technology/${id}`, { method: "DELETE" });
//       if (!res.ok) throw new Error("Could not delete technology");
//       fetchAllData();
//     } catch (err) {
//       Alert.alert("Error", err.message);
//     }
//   };

//   // ------------------- PORTFOLIO UPDATE -------------------
//   const handleUpdatePortfolio = async () => {
//     setUpdating(true);
//     try {
//       const payload = { RegNo: portfolio.Reg_No, Skills: skills, Technologies: techs };
//       const res = await fetch(`${BASE_URL}/api/student/updatePortfolio`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (res.ok) Alert.alert("Success", "Portfolio updated successfully!");
//       else Alert.alert("Error", "Failed to update portfolio");
//       fetchAllData();
//     } catch (err) {
//       Alert.alert("Error", "Something went wrong");
//     } finally {
//       setUpdating(false);
//     }
//   };

//   if (loading)
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#4AE9C8" />
//       </View>
//     );

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={{ padding: 20 }}>
//         {/* Header */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()}>
//             <Icon name="arrow-back" size={26} color="#000" />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>My Portfolio</Text>
//           {studentImage && <Image source={{ uri: `${BASE_URL}${studentImage}` }} style={styles.headerLogo} />}
//         </View>

//         {/* Skills */}
//         <Text style={styles.sectionTitle}>Skills</Text>
//         <View style={styles.inlineRow}>
//           <View style={[styles.dropdown, { flex: 1 }]}>
//             <Picker selectedValue={selectedSkill} onValueChange={setSelectedSkill}>
//               <Picker.Item label="Select Skill" value="" />
//               {allSkills.map((s) => (
//                 <Picker.Item key={s.skill_id} label={s.skill_name} value={s.skill_id} />
//               ))}
//             </Picker>
//           </View>
//           <View style={[styles.dropdown, { flex: 1 }]}>
//             <Picker selectedValue={skillLevel} onValueChange={setSkillLevel}>
//               <Picker.Item label="Select Level" value="" />
//               {levelOptions.map((l, i) => (
//                 <Picker.Item key={i} label={l} value={l} />
//               ))}
//             </Picker>
//           </View>
//           <TouchableOpacity style={styles.plusBtn} onPress={addOrEditSkill}>
//             <Icon name="add" size={26} color="#fff" />
//           </TouchableOpacity>
//         </View>
//         {skills.map((s, i) => (
//           <ListItem
//             key={i}
//             title={s.SkillName}
//             subtitle={s.SkillLevel}
//             onEdit={() => editSkill(s, i)}
//             onDelete={() => deleteSkill(s.Id)}
//           />
//         ))}

//         {/* Technologies */}
//         <Text style={styles.sectionTitle}>Technologies</Text>
//         <View style={styles.inlineRow}>
//           <View style={[styles.dropdown, { flex: 1 }]}>
//             <Picker selectedValue={selectedTech} onValueChange={setSelectedTech}>
//               <Picker.Item label="Select Technology" value="" />
//               {allTechs.map((t) => (
//                 <Picker.Item key={t.tech_id} label={t.tech_name} value={t.tech_id} />
//               ))}
//             </Picker>
//           </View>
//           <View style={[styles.dropdown, { flex: 1 }]}>
//             <Picker selectedValue={techLevel} onValueChange={setTechLevel}>
//               <Picker.Item label="Select Level" value="" />
//               {levelOptions.map((l, i) => (
//                 <Picker.Item key={i} label={l} value={l} />
//               ))}
//             </Picker>
//           </View>
//           <TouchableOpacity style={styles.plusBtn} onPress={addOrEditTech}>
//             <Icon name="add" size={26} color="#fff" />
//           </TouchableOpacity>
//         </View>
//         {techs.map((t, i) => (
//           <ListItem
//             key={i}
//             title={t.TechName}
//             subtitle={t.TechLevel}
//             onEdit={() => editTech(t, i)}
//             onDelete={() => deleteTech(t.Id)}
//           />
//         ))}

//         {/* Update Button */}
//         <TouchableOpacity style={[styles.updateBtn, updating && { opacity: 0.7 }]} onPress={handleUpdatePortfolio} disabled={updating}>
//           {updating ? <ActivityIndicator color="#fff" /> : <Text style={styles.updateText}>Update Portfolio</Text>}
//         </TouchableOpacity>
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// // ----------------- Helper Components -----------------
// const ListItem = ({ title, subtitle, onEdit, onDelete }) => (
//   <View style={styles.itemCard}>
//     <View>
//       <Text style={styles.itemTitle}>{title}</Text>
//       <Text style={styles.itemSubtitle}>{subtitle}</Text>
//     </View>
//     <View style={styles.iconRow}>
//       <TouchableOpacity onPress={onEdit}>
//         <Icon name="edit" size={22} color="#4AE9C8" />
//       </TouchableOpacity>
//       <TouchableOpacity onPress={onDelete} style={{ marginLeft: 10 }}>
//         <Icon name="delete" size={22} color="red" />
//       </TouchableOpacity>
//     </View>
//   </View>
// );

// // ----------------- Styles -----------------
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
//   header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
//   headerTitle: { fontSize: 18, fontWeight: "bold" },
//   headerLogo: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: "#4AE9C8" },
//   sectionTitle: { fontSize: 18, fontWeight: "700", color: "#4AE9C8", marginTop: 15, marginBottom: 8 },
//   inlineRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
//   dropdown: { borderWidth: 1, borderColor: "#ccc", borderRadius: 10, backgroundColor: "#f9f9f9", justifyContent: "center", height: 45 },
//   plusBtn: { backgroundColor: "#4AE9C8", borderRadius: 10, width: 45, height: 45, justifyContent: "center", alignItems: "center" },
//   itemCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fefefe", borderRadius: 12, padding: 12, marginVertical: 6, borderWidth: 1, borderColor: "#e5e5e5" },
//   itemTitle: { fontWeight: "600", color: "black", fontSize: 15 },
//   itemSubtitle: { color: "#666", fontSize: 13, marginTop: 2 },
//   iconRow: { flexDirection: "row", alignItems: "center" },
//   updateBtn: { backgroundColor: "#4AE9C8", paddingVertical: 15, borderRadius: 15, marginTop: 20 },
//   updateText: { color: "#fff", textAlign: "center", fontWeight: "bold", fontSize: 16 },
// });

// export default StudentPortfolioUpdateScreen;



import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/MaterialIcons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import BASE_URL from "../../components/Config";

const ADD_NEW_VALUE = "__ADD_NEW__";

const StudentPortfolioUpdateScreen = ({ navigation }) => {
  const [portfolio, setPortfolio] = useState({});
  const [loading, setLoading] = useState(true);      // initial load
  const [updating, setUpdating] = useState(false);   // update button loader
  const [studentImage, setStudentImage] = useState(null);

  // ---- Master lists (dropdown sources)
  const [masterSkills, setMasterSkills] = useState([]);   // [{skill_id, skill_name}]
  const [masterTechs, setMasterTechs] = useState([]);     // [{tech_id, tech_name}]
  const [listsLoading, setListsLoading] = useState(false);

  // ---- Student portfolio arrays
  const [skills, setSkills] = useState([]);
  const [techs, setTechs] = useState([]);
  const [projects, setProjects] = useState([]);

  // ---- Skills form state
  const [selectedSkillName, setSelectedSkillName] = useState("");
  const [customSkillName, setCustomSkillName] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [editSkillIndex, setEditSkillIndex] = useState(null);

  // ---- Tech form state
  const [selectedTechName, setSelectedTechName] = useState("");
  const [customTechName, setCustomTechName] = useState("");
  const [techLevel, setTechLevel] = useState("");
  const [editTechIndex, setEditTechIndex] = useState(null);

  // ---- Projects form state (unchanged)
  const [projTitle, setProjTitle] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [editProjIndex, setEditProjIndex] = useState(null);

  const levelOptions = ["Beginner", "Intermediate", "Expert"];

  useEffect(() => {
    (async () => {
      await fetchMasterLists();
      await fetchPortfolio(true);
    })();
  }, []);

  // ---------- Fetch Master Lists ----------
  const fetchMasterLists = async () => {
    try {
      setListsLoading(true);

      const [skillsRes, techRes] = await Promise.all([
        fetch(`${BASE_URL}/api/student/api/skills`),
        fetch(`${BASE_URL}/api/student/technology/get-all`),
      ]);

      const skillsRaw = await skillsRes.text();
      const techRaw = await techRes.text();

      let skillsJson = [];
      let techJson = [];

      try { skillsJson = skillsRaw ? JSON.parse(skillsRaw) : []; } catch { skillsJson = []; }
      try { techJson = techRaw ? JSON.parse(techRaw) : []; } catch { techJson = []; }

      if (skillsRes.ok && Array.isArray(skillsJson)) setMasterSkills(skillsJson);
      if (techRes.ok && Array.isArray(techJson)) setMasterTechs(techJson);

      if (!skillsRes.ok) console.log("Master skills failed:", skillsRes.status, skillsRaw);
      if (!techRes.ok) console.log("Master tech failed:", techRes.status, techRaw);
    } catch (e) {
      console.log("fetchMasterLists error:", e);
    } finally {
      setListsLoading(false);
    }
  };

  // ---------- Helpers ----------
  const normalize = (s) => (s || "").trim().toLowerCase();

  const masterSkillNames = useMemo(
    () => masterSkills.map((s) => s.skill_name).filter(Boolean),
    [masterSkills]
  );

  const masterTechNames = useMemo(
    () => masterTechs.map((t) => t.tech_name).filter(Boolean),
    [masterTechs]
  );

  const resolveFinalSkillName = () => {
    if (selectedSkillName === ADD_NEW_VALUE) return customSkillName.trim();
    return (selectedSkillName || "").trim();
  };

  const resolveFinalTechName = () => {
    if (selectedTechName === ADD_NEW_VALUE) return customTechName.trim();
    return (selectedTechName || "").trim();
  };

  const addToMasterSkillsIfMissing = (name) => {
    const n = name.trim();
    if (!n) return;
    const exists = masterSkillNames.some((x) => normalize(x) === normalize(n));
    if (exists) return;

    // local add only (backend master skill insert endpoint not shown)
    setMasterSkills((prev) => [
      ...prev,
      { skill_id: -Date.now(), skill_name: n },
    ]);
  };

  const addToMasterTechsIfMissing = (name) => {
    const n = name.trim();
    if (!n) return;
    const exists = masterTechNames.some((x) => normalize(x) === normalize(n));
    if (exists) return;

    // local add (backend will create on updatePortfolio anyway)
    setMasterTechs((prev) => [
      ...prev,
      { tech_id: -Date.now(), tech_name: n },
    ]);
  };

  const resetSkillForm = () => {
    setSelectedSkillName("");
    setCustomSkillName("");
    setSkillLevel("");
    setEditSkillIndex(null);
  };

  const resetTechForm = () => {
    setSelectedTechName("");
    setCustomTechName("");
    setTechLevel("");
    setEditTechIndex(null);
  };

  // ---------- Fetch Portfolio ----------
  const fetchPortfolio = async (showScreenLoader = false) => {
    try {
      if (showScreenLoader) setLoading(true);

      const regNo = await AsyncStorage.getItem("studentId");
      if (!regNo) {
        Alert.alert("Error", "Student RegNo not found. Please login again.");
        navigation.replace("LoginScreen");
        return;
      }

      const res = await fetch(`${BASE_URL}/api/student/getPortfolio/${regNo}`);
      const raw = await res.text();

      let data = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = null;
      }

      if (res.ok && data) {
        setPortfolio(data);
        setStudentImage(data.s_profilepic);

        setSkills(
          (data.Skills || []).map((s) => ({
            Id: s.id,
            SkillName: s.skill_name,
            SkillLevel: s.skill_level,
          }))
        );

        setTechs(
          (data.Technologies || []).map((t) => ({
            Id: t.id,
            TechId: t.tech_id, // keep for reference (not required in payload)
            TechName: t.tech_name,
            ExperienceLevel: t.tech_level,
          }))
        );

        setProjects(
          (data.Projects || []).map((p) => ({
            Id: p.id,
            Title: p.p_title,
            Description: p.p_description,
          }))
        );
      } else {
        if (showScreenLoader) Alert.alert("Error", "Failed to load portfolio.");
        console.log("Portfolio fetch failed:", res.status, raw);
      }
    } catch (err) {
      console.log("Fetch error:", err);
      if (showScreenLoader) Alert.alert("Error", "Could not fetch portfolio.");
    } finally {
      if (showScreenLoader) setLoading(false);
    }
  };

  // ---------- Skills CRUD (UPDATED: dropdown + add new) ----------
  const addOrEditSkill = () => {
    const finalName = resolveFinalSkillName();
    if (!finalName || !skillLevel.trim()) {
      Alert.alert("Validation", "Select skill (or add new) and select level.");
      return;
    }

    // add to dropdown locally if new
    addToMasterSkillsIfMissing(finalName);

    const newSkill = {
      Id: editSkillIndex !== null ? skills[editSkillIndex]?.Id : null,
      SkillName: finalName,
      SkillLevel: skillLevel,
    };

    // prevent duplicates (same name + level), except current editing item
    const dup = skills.some((s, idx) => {
      if (editSkillIndex !== null && idx === editSkillIndex) return false;
      return normalize(s.SkillName) === normalize(finalName) && normalize(s.SkillLevel) === normalize(skillLevel);
    });
    if (dup) {
      Alert.alert("Duplicate", "This skill with same level already exists.");
      return;
    }

    const updated = [...skills];
    if (editSkillIndex !== null) updated[editSkillIndex] = newSkill;
    else updated.push(newSkill);

    setSkills(updated);
    resetSkillForm();
  };

  const handleEditSkill = (item, index) => {
    // if skill exists in master list, select it; else go to add-new mode with prefilled text
    const existsInMaster = masterSkillNames.some((x) => normalize(x) === normalize(item.SkillName));
    if (existsInMaster) {
      setSelectedSkillName(item.SkillName);
      setCustomSkillName("");
    } else {
      setSelectedSkillName(ADD_NEW_VALUE);
      setCustomSkillName(item.SkillName);
    }
    setSkillLevel(item.SkillLevel);
    setEditSkillIndex(index);
  };

  const handleDeleteSkill = (index) => {
    const updated = [...skills];
    updated.splice(index, 1);
    setSkills(updated);
    if (editSkillIndex === index) resetSkillForm();
  };

  // ---------- Technologies CRUD (UPDATED: dropdown + add new) ----------
  const addOrEditTech = () => {
    const finalName = resolveFinalTechName();
    if (!finalName || !techLevel.trim()) {
      Alert.alert("Validation", "Select technology (or add new) and select level.");
      return;
    }

    addToMasterTechsIfMissing(finalName);

    const newTech = {
      Id: editTechIndex !== null ? techs[editTechIndex]?.Id : null,
      TechName: finalName,
      ExperienceLevel: techLevel,
    };

    const dup = techs.some((t, idx) => {
      if (editTechIndex !== null && idx === editTechIndex) return false;
      return normalize(t.TechName) === normalize(finalName) && normalize(t.ExperienceLevel) === normalize(techLevel);
    });
    if (dup) {
      Alert.alert("Duplicate", "This technology with same level already exists.");
      return;
    }

    const updated = [...techs];
    if (editTechIndex !== null) updated[editTechIndex] = { ...updated[editTechIndex], ...newTech };
    else updated.push(newTech);

    setTechs(updated);
    resetTechForm();
  };

  const handleEditTech = (item, index) => {
    const existsInMaster = masterTechNames.some((x) => normalize(x) === normalize(item.TechName));
    if (existsInMaster) {
      setSelectedTechName(item.TechName);
      setCustomTechName("");
    } else {
      setSelectedTechName(ADD_NEW_VALUE);
      setCustomTechName(item.TechName);
    }
    setTechLevel(item.ExperienceLevel);
    setEditTechIndex(index);
  };

  const handleDeleteTech = (index) => {
    const updated = [...techs];
    updated.splice(index, 1);
    setTechs(updated);
    if (editTechIndex === index) resetTechForm();
  };

  // ---------- Projects CRUD (unchanged) ----------
  const addOrEditProject = () => {
    if (!projTitle.trim() || !projDesc.trim()) {
      Alert.alert("Validation", "Enter project title and description.");
      return;
    }
    const newProj = {
      Id: editProjIndex !== null ? projects[editProjIndex]?.Id : null,
      Title: projTitle,
      Description: projDesc,
    };
    const updated = [...projects];
    if (editProjIndex !== null) updated[editProjIndex] = newProj;
    else updated.push(newProj);
    setProjects(updated);
    setProjTitle("");
    setProjDesc("");
    setEditProjIndex(null);
  };

  const handleEditProject = (item, index) => {
    setProjTitle(item.Title);
    setProjDesc(item.Description);
    setEditProjIndex(index);
  };

  const handleDeleteProject = (index) => {
    const updated = [...projects];
    updated.splice(index, 1);
    setProjects(updated);
  };

  // ---------- Update Portfolio ----------
  const handleUpdatePortfolio = async () => {
    if (updating) return;

    try {
      setUpdating(true);

      const payload = {
        RegNo: portfolio.Reg_No,
        Skills: skills,
        Projects: projects,
        Technologies: techs,
      };

      console.log("📤 Sending payload:", payload);

      const res = await fetch(`${BASE_URL}/api/student/updatePortfolio`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const raw = await res.text();
      let msg = raw;

      try {
        const j = raw ? JSON.parse(raw) : null;
        msg = j?.message || j?.error || raw;
      } catch {}

      if (res.ok) {
        Alert.alert("✅ Success", "Portfolio updated successfully!");
        await fetchPortfolio(false); // silent refresh
        // optional: refresh master tech list because backend might have inserted new tech_id
        await fetchMasterLists();
      } else {
        Alert.alert("Error", msg || "Failed to update portfolio.");
      }
    } catch (err) {
      console.log("Update error:", err);
      Alert.alert("Error", "Something went wrong while updating.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4AE9C8" />
        <Text style={{ marginTop: 10 }}>Loading portfolio...</Text>
      </View>
    );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Portfolio</Text>
        {studentImage ? (
          <Image
            source={{
              uri: `${BASE_URL}${studentImage.startsWith("/") ? "" : "/"}${studentImage}`,
            }}
            style={styles.headerLogo}
          />
        ) : (
          <View style={[styles.headerLogo, { backgroundColor: "#ccc" }]} />
        )}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {/* Student Info */}
        <View style={styles.card}>
          <Text style={styles.label}>Full Name</Text>
          <Text style={styles.value}>{portfolio.FullName}</Text>

          <Text style={styles.label}>Reg No</Text>
          <Text style={styles.value}>{portfolio.Reg_No}</Text>

          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{portfolio.s_email || "N/A"}</Text>

          <Text style={styles.label}>Start Semester</Text>
          <Text style={styles.value}>{portfolio.SemesterInfo?.StartSemester || "N/A"}</Text>

          <Text style={styles.label}>Semester Number</Text>
          <Text style={styles.value}>{portfolio.SemesterInfo?.SemesterNumber || "N/A"}</Text>

          <Text style={styles.label}>CGPA</Text>
          <Text style={styles.value}>{portfolio.CGPA || "N/A"}</Text>
        </View>

        {/* Skills (UPDATED) */}
        <Section title="Skills">
          <DropdownRow
            leftLabel="Skill"
            rightLabel="Level"
            loading={listsLoading}
            selectedLeft={selectedSkillName}
            onChangeLeft={(v) => {
              setSelectedSkillName(v);
              if (v !== ADD_NEW_VALUE) setCustomSkillName("");
            }}
            customLeftValue={customSkillName}
            onChangeCustomLeft={setCustomSkillName}
            leftItems={masterSkillNames}
            leftPlaceholder="Select Skill"
            allowAddNew
            selectedRight={skillLevel}
            onChangeRight={setSkillLevel}
            rightItems={levelOptions}
            rightPlaceholder="Select Level"
            onAdd={addOrEditSkill}
            isEditing={editSkillIndex !== null}
            onCancelEdit={resetSkillForm}
          />

          {skills.map((item, i) => (
            <ListItem
              key={`${item.Id ?? "new"}-${i}`}
              title={item.SkillName}
              subtitle={item.SkillLevel}
              onEdit={() => handleEditSkill(item, i)}
              onDelete={() => handleDeleteSkill(i)}
            />
          ))}
        </Section>

        {/* Technologies (UPDATED) */}
        <Section title="Technologies">
          <DropdownRow
            leftLabel="Technology"
            rightLabel="Level"
            loading={listsLoading}
            selectedLeft={selectedTechName}
            onChangeLeft={(v) => {
              setSelectedTechName(v);
              if (v !== ADD_NEW_VALUE) setCustomTechName("");
            }}
            customLeftValue={customTechName}
            onChangeCustomLeft={setCustomTechName}
            leftItems={masterTechNames}
            leftPlaceholder="Select Technology"
            allowAddNew
            selectedRight={techLevel}
            onChangeRight={setTechLevel}
            rightItems={levelOptions}
            rightPlaceholder="Select Level"
            onAdd={addOrEditTech}
            isEditing={editTechIndex !== null}
            onCancelEdit={resetTechForm}
          />

          {techs.map((item, i) => (
            <ListItem
              key={`${item.Id ?? "new"}-${i}`}
              title={item.TechName}
              subtitle={item.ExperienceLevel}
              onEdit={() => handleEditTech(item, i)}
              onDelete={() => handleDeleteTech(i)}
            />
          ))}
        </Section>

        {/* Projects (unchanged) */}
        <Section title="Projects">
          <InlineInputTwo
            placeholder1="Title"
            placeholder2="Description"
            value1={projTitle}
            setValue1={setProjTitle}
            value2={projDesc}
            setValue2={setProjDesc}
            onAdd={addOrEditProject}
            isEditing={editProjIndex !== null}
            onCancelEdit={() => {
              setProjTitle("");
              setProjDesc("");
              setEditProjIndex(null);
            }}
          />
          {projects.map((item, i) => (
            <ListItem
              key={`${item.Id ?? "new"}-${i}`}
              title={item.Title}
              subtitle={item.Description}
              onEdit={() => handleEditProject(item, i)}
              onDelete={() => handleDeleteProject(i)}
            />
          ))}
        </Section>

        {/* Update Button */}
        <TouchableOpacity
          style={[styles.updateBtn, updating && { opacity: 0.7 }]}
          onPress={handleUpdatePortfolio}
          disabled={updating}
        >
          {updating ? (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={[styles.updateText, { marginLeft: 10 }]}>Updating...</Text>
            </View>
          ) : (
            <Text style={styles.updateText}>Update Portfolio</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// ---------- Helper Components ----------
const Section = ({ title, children }) => (
  <View style={{ marginTop: 25 }}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const DropdownRow = ({
  leftLabel,
  rightLabel,
  loading,
  selectedLeft,
  onChangeLeft,
  customLeftValue,
  onChangeCustomLeft,
  leftItems,
  leftPlaceholder,
  allowAddNew,
  selectedRight,
  onChangeRight,
  rightItems,
  rightPlaceholder,
  onAdd,
  isEditing,
  onCancelEdit,
}) => (
  <View>
    <View style={styles.inlineRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.smallLabel}>{leftLabel}</Text>
        <View style={styles.dropdown}>
          <Picker selectedValue={selectedLeft} onValueChange={onChangeLeft} enabled={!loading}>
            <Picker.Item label={loading ? "Loading..." : leftPlaceholder} value="" />
            {leftItems.map((name, idx) => (
              <Picker.Item key={`${name}-${idx}`} label={name} value={name} />
            ))}
            {allowAddNew ? <Picker.Item label="➕ Add New..." value={ADD_NEW_VALUE} /> : null}
          </Picker>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.smallLabel}>{rightLabel}</Text>
        <View style={styles.dropdown}>
          <Picker selectedValue={selectedRight} onValueChange={onChangeRight}>
            <Picker.Item label={rightPlaceholder} value="" />
            {rightItems.map((opt, i) => (
              <Picker.Item key={i} label={opt} value={opt} />
            ))}
          </Picker>
        </View>
      </View>

      <TouchableOpacity style={styles.plusBtn} onPress={onAdd}>
        <Icon name={isEditing ? "check" : "add"} size={26} color="#fff" />
      </TouchableOpacity>
    </View>

    {selectedLeft === ADD_NEW_VALUE ? (
      <View style={{ marginTop: 10 }}>
        <Text style={styles.smallLabel}>New Name</Text>
        <TextInput
          placeholder="Type new name"
          placeholderTextColor="#999"
          style={styles.input}
          value={customLeftValue}
          onChangeText={onChangeCustomLeft}
        />
      </View>
    ) : null}

    {isEditing ? (
      <TouchableOpacity style={styles.cancelEditBtn} onPress={onCancelEdit}>
        <Icon name="close" size={18} color="#333" />
        <Text style={styles.cancelEditText}>Cancel Edit</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const InlineInputTwo = ({ placeholder1, value1, setValue1, placeholder2, value2, setValue2, onAdd, isEditing, onCancelEdit }) => (
  <View>
    <View style={styles.inlineRow}>
      <TextInput
        placeholder={placeholder1}
        style={[styles.input, { flex: 1 }]}
        value={value1}
        onChangeText={setValue1}
        placeholderTextColor="#999"
      />
      <TextInput
        placeholder={placeholder2}
        style={[styles.input, { flex: 1 }]}
        value={value2}
        onChangeText={setValue2}
        placeholderTextColor="#999"
      />
      <TouchableOpacity style={styles.plusBtn} onPress={onAdd}>
        <Icon name={isEditing ? "check" : "add"} size={26} color="#fff" />
      </TouchableOpacity>
    </View>

    {isEditing ? (
      <TouchableOpacity style={styles.cancelEditBtn} onPress={onCancelEdit}>
        <Icon name="close" size={18} color="#333" />
        <Text style={styles.cancelEditText}>Cancel Edit</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const ListItem = ({ title, subtitle, onEdit, onDelete }) => (
  <View style={styles.itemCard}>
    <View style={{ flex: 1, paddingRight: 10 }}>
      <Text style={styles.itemTitle}>{title}</Text>
      <Text style={styles.itemSubtitle}>{subtitle}</Text>
    </View>
    <View style={styles.iconRow}>
      <TouchableOpacity onPress={onEdit}>
        <Icon name="edit" size={22} color="#4AE9C8" />
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete}>
        <Icon name="delete" size={22} color="red" style={{ marginLeft: 10 }} />
      </TouchableOpacity>
    </View>
  </View>
);

export default StudentPortfolioUpdateScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    elevation: 2,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
  headerLogo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#4AE9C8",
  },

  card: {
    backgroundColor: "#fefefe",
    borderRadius: 15,
    padding: 16,
    elevation: 2,
    marginTop: 15,
  },
  label: { fontSize: 13, color: "#444", fontWeight: "600" },
  value: { fontSize: 15, color: "#000", marginBottom: 8 },

  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#4AE9C8", marginBottom: 8 },
  smallLabel: { fontSize: 12, color: "#444", fontWeight: "600", marginBottom: 4 },

  inlineRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "#f9f9f9",
    color: "#000",
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    backgroundColor: "#f9f9f9",
    justifyContent: "center",
    height: 45,
  },
  plusBtn: {
    backgroundColor: "#4AE9C8",
    borderRadius: 10,
    width: 45,
    height: 45,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelEditBtn: {
    marginTop: 10,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  cancelEditText: { marginLeft: 6, color: "#333", fontWeight: "600" },

  itemCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fefefe",
    borderRadius: 12,
    padding: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    elevation: 1,
  },
  itemTitle: { fontWeight: "600", color: "black", fontSize: 15 },
  itemSubtitle: { color: "#666", fontSize: 13, marginTop: 2 },
  iconRow: { flexDirection: "row", alignItems: "center" },

  updateBtn: {
    backgroundColor: "#4AE9C8",
    paddingVertical: 15,
    borderRadius: 15,
    marginTop: 25,
  },
  updateText: { color: "#fff", textAlign: "center", fontSize: 16, fontWeight: "bold" },
});
