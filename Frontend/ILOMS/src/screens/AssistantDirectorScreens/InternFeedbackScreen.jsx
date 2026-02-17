// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   ActivityIndicator,
//   TouchableOpacity,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import BASE_URL from '../../components/Config';

// const questions = [
//   { id: 1, text: 'Did the company provide clear instructions for your tasks?' },
//   { id: 2, text: 'Are you satisfied with the work environment and guidance?' },
//   { id: 3, text: 'Would you recommend this company to other students?' },
// ];

// const InternFeedbackScreen = ({ route, navigation }) => {
//   const { companyId, companyName } = route.params;
//   const [feedback, setFeedback] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [expanded, setExpanded] = useState({}); // Track expanded cards

//   useEffect(() => {
//     fetchFeedback();
//   }, []);

//   const fetchFeedback = async () => {
//     try {
//       const response = await fetch(`${BASE_URL}/api/AD/companyfeedback/${companyId}`);
//       const text = await response.text();
//       const json = text ? JSON.parse(text) : {};
//       setFeedback(json.data || []);
//     } catch (err) {
//       console.log(err);
//       alert("Failed to load feedback");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleExpand = (index) => {
//     setExpanded((prev) => ({
//       ...prev,
//       [index]: !prev[index],
//     }));
//   };

//   const renderStars = (score) => {
//     const stars = [];
//     for (let i = 0; i < 3; i++) {
//       stars.push(
//         <Icon
//           key={i}
//           name="star"
//           size={16}
//           color={i < score ? '#FFD700' : '#ccc'}
//           style={{ marginRight: 2 }}
//         />
//       );
//     }
//     return <View style={styles.starsRow}>{stars}</View>;
//   };

//   const getColorByStatus = (status) => {
//     switch (status?.toLowerCase()) {
//       case "completed": return "#4caf50";
//       case "ongoing": return "#ff9800";
//       case "joined": return "#2196f3";
//       default: return "#777";
//     }
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <Icon name="arrow-back" size={26} onPress={() => navigation.goBack()} />
//         <Text style={styles.headerTitle}>{companyName} - Feedback</Text>
//         <View style={{ width: 30 }} />
//       </View>

//       {loading ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#007bff" />
//         </View>
//       ) : feedback.length === 0 ? (
//         <View style={styles.center}>
//           <Text>No feedback submitted yet.</Text>
//         </View>
//       ) : (
//         <ScrollView style={{ padding: 12 }}>
//           {feedback.map((item, index) => (
//             <View key={index} style={styles.card}>
//               {/* Top Row: Name + Score */}
//               <View style={styles.topRow}>
//                 <View style={{ flex: 1 }}>
//                   <Text style={styles.studentName}>{item.StudentName}</Text>
//                   <Text style={styles.regNo}>{item.RegNo}</Text>
//                 </View>
//                 {renderStars(item.Score)}
//               </View>

//               {/* Job Title + Status + Feedback Date */}
//               <View style={styles.infoRow}>
//                 <Text style={styles.jobTitle}>Job: {item.JobTitle}</Text>
//                 <Text style={[styles.status, { color: getColorByStatus(item.Internship_Status) }]}>
//                   {item.Internship_Status}
//                 </Text>
//               </View>
//               <Text style={styles.feedbackDate}>📅 Feedback: {item.feedback_date?.split("T")[0]}</Text>

//               {/* Expand Button */}
//               <TouchableOpacity
//                 style={styles.expandBtn}
//                 onPress={() => toggleExpand(index)}
//               >
//                 <Text style={styles.expandText}>
//                   {expanded[index] ? "Hide Details" : "View Details"}
//                 </Text>
//                 <Icon name={expanded[index] ? "expand-less" : "expand-more"} size={22} />
//               </TouchableOpacity>

//               {/* Expanded Section */}
//               {expanded[index] && (
//                 <View style={styles.expandedSection}>
//                   {questions.map((q, qIndex) => (
//                     <View key={qIndex} style={styles.block}>
//                       <Text style={styles.qText}>{q.text}</Text>
//                       <Text style={styles.qTitle}>
//                         Answer: {item[`question_${q.id}_answer`]}
//                       </Text>
//                       {item[`question_${q.id}_comment`] ? (
//                         <Text style={styles.comment}>{item[`question_${q.id}_comment`]}</Text>
//                       ) : null}
//                     </View>
//                   ))}
//                   <Text style={styles.overall}>
//                     ⭐ Overall: {item.overall_feedback || "No overall feedback"}
//                   </Text>
//                 </View>
//               )}
//             </View>
//           ))}
//         </ScrollView>
//       )}
//     </SafeAreaView>
//   );
// };

// export default InternFeedbackScreen;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#f8f9fa' },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

//   header: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderColor: '#ddd' },
//   headerTitle: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '700' },

//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 14,
//     marginVertical: 8,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },

//   topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
//   studentName: { fontSize: 16, fontWeight: '700', color: '#007bff' },
//   regNo: { fontSize: 13, color: '#555' },
//   starsRow: { flexDirection: 'row' },

//   infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
//   jobTitle: { fontSize: 14, fontWeight: '600', color: '#333' },
//   status: { fontSize: 14, fontWeight: '700' },
//   feedbackDate: { fontSize: 12, color: '#555', marginBottom: 6 },

//   expandBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
//   expandText: { fontSize: 13, fontWeight: '700', color: '#007bff' },

//   expandedSection: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8 },

//   block: { marginTop: 10 },
//   qText: { fontSize: 13, color: '#111', fontStyle: 'italic', marginBottom: 2 },
//   qTitle: { fontWeight: '700', color: '#333' },
//   comment: { fontSize: 13, color: '#555', marginTop: 2 },
//   overall: { marginTop: 12, fontWeight: '700', color: '#ff9800' },
// });


// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   ActivityIndicator,
//   TouchableOpacity,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import BASE_URL from '../../components/Config';

// const questions = [
//   { id: 1, text: 'Did the company provide clear instructions for your tasks?' },
//   { id: 2, text: 'Are you satisfied with the work environment and guidance?' },
//   { id: 3, text: 'Would you recommend this company to other students?' },
// ];

// const InternFeedbackScreen = ({ route, navigation }) => {
//   const { companyId, companyName } = route.params;
//   const [feedback, setFeedback] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [expanded, setExpanded] = useState({});

//   useEffect(() => {
//     fetchFeedback();
//   }, []);

//   const fetchFeedback = async () => {
//     try {
//       const response = await fetch(`${BASE_URL}/api/AD/companyfeedback/${companyId}`);
//       const text = await response.text();
//       const json = text ? JSON.parse(text) : {};
//       setFeedback(json.data || []);
//     } catch (err) {
//       console.log(err);
//       alert("Failed to load feedback");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleExpand = (index) => {
//     setExpanded((prev) => ({
//       ...prev,
//       [index]: !prev[index],
//     }));
//   };

//   const getColorByStatus = (status) => {
//     switch ((status || '').toLowerCase()) {
//       case "completed": return "#4caf50";
//       case "ongoing": return "#ff9800";
//       case "joined": return "#2196f3";
//       default: return "#777";
//     }
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* Header */}
//       <View style={styles.header}>
//         <Icon name="arrow-back" size={26} onPress={() => navigation.goBack()} />
//         <Text style={styles.headerTitle}>{companyName} - Feedback</Text>
//         <View style={{ width: 30 }} />
//       </View>

//       {loading ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#007bff" />
//         </View>
//       ) : feedback.length === 0 ? (
//         <View style={styles.center}>
//           <Text>No feedback submitted yet.</Text>
//         </View>
//       ) : (
//         <ScrollView style={{ padding: 12 }}>
//           {feedback.map((item, index) => (
//             <View key={index} style={styles.card}>
              
//               {/* Top Row: Name only */}
//               <View style={styles.topRow}>
//                 <View style={{ flex: 1 }}>
//                   <Text style={styles.studentName}>{item.StudentName}</Text>
//                   <Text style={styles.regNo}>{item.RegNo}</Text>
//                 </View>
//               </View>

//               {/* Job Title + Status */}
//               <View style={styles.infoRow}>
//                 <Text style={styles.jobTitle}>Job: {item.JobTitle}</Text>
//                 <Text style={[styles.status, { color: getColorByStatus(item.Internship_Status) }]}>
//                   {item.Internship_Status}
//                 </Text>
//               </View>

//               {/* Feedback Date */}
//               <Text style={styles.feedbackDate}>
//                 📅 Feedback: {item.feedback_date?.split("T")[0]}
//               </Text>

//               {/* Expand / Collapse Button */}
//               <TouchableOpacity
//                 style={styles.expandBtn}
//                 onPress={() => toggleExpand(index)}
//               >
//                 <Text style={styles.expandText}>
//                   {expanded[index] ? "Hide Details" : "View Details"}
//                 </Text>
//                 <Icon name={expanded[index] ? "expand-less" : "expand-more"} size={22} />
//               </TouchableOpacity>

//               {/* Expanded Details */}
//               {expanded[index] && (
//                 <View style={styles.expandedSection}>
//                   {questions.map((q, qIndex) => (
//                     <View key={qIndex} style={styles.block}>
//                       <Text style={styles.qText}>{q.text}</Text>
//                       <Text style={styles.qTitle}>
//                         Answer: {item[`question_${q.id}_answer`]}
//                       </Text>

//                       {item[`question_${q.id}_comment`] ? (
//                         <Text style={styles.comment}>
//                           {item[`question_${q.id}_comment`]}
//                         </Text>
//                       ) : null}
//                     </View>
//                   ))}

//                   <Text style={styles.overall}>
//                     ⭐ Overall: {item.overall_feedback || "No overall feedback"}
//                   </Text>
//                 </View>
//               )}
//             </View>
//           ))}
//         </ScrollView>
//       )}
//     </SafeAreaView>
//   );
// };

// export default InternFeedbackScreen;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: '#f8f9fa' },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

//   header: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderColor: '#ddd' },
//   headerTitle: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '700' },

//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 14,
//     marginVertical: 8,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },

//   topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
//   studentName: { fontSize: 16, fontWeight: '700', color: '#007bff' },
//   regNo: { fontSize: 13, color: '#555' },

//   infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
//   jobTitle: { fontSize: 14, fontWeight: '600', color: '#333' },
//   status: { fontSize: 14, fontWeight: '700' },

//   feedbackDate: { fontSize: 12, color: '#555', marginBottom: 6 },

//   expandBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
//   expandText: { fontSize: 13, fontWeight: '700', color: '#007bff' },

//   expandedSection: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8 },

//   block: { marginTop: 10 },
//   qText: { fontSize: 13, color: '#111', fontStyle: 'italic', marginBottom: 2 },
//   qTitle: { fontWeight: '700', color: '#333' },
//   comment: { fontSize: 13, color: '#555', marginTop: 2 },

//   overall: { marginTop: 12, fontWeight: '700', color: '#ff9800' },
// });



// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ActivityIndicator,
//   ScrollView,
//   TouchableOpacity
// } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import BASE_URL from "../../components/Config";
// import { useNavigation, useRoute } from "@react-navigation/native";

// const StudentFeedbackDetailScreen = () => {

//   const route = useRoute();
//   const navigation = useNavigation();

//   const { studentRegNo, studentName } = route.params;

//   const [feedbackList, setFeedbackList] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // Rating Text Map
//   const ratingText = {
//     1: "Strongly Disagree",
//     2: "Disagree",
//     3: "Neutral",
//     4: "Agree",
//     5: "Strongly Agree"
//   };

//   useEffect(() => { load(); }, []);

//   const load = async () => {
//     try {
//       const res = await fetch(
//         `${BASE_URL}/api/task/getcompanyfeedbackbystudent/${studentRegNo}`
//       );

//       const json = await res.json();
//       setFeedbackList(json.data || []);

//     } catch (e) {
//       console.log(e);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <View style={{ flex: 1, backgroundColor: "#fff" }}>

//       {/* ===== HEADER ===== */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} />
//         </TouchableOpacity>

//         <Text style={styles.headerTitle}>Feedback - {studentName}</Text>

//         <View style={{ width: 30 }} />
//       </View>

//       {/* ===== BODY ===== */}
//       {loading ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#007bff" />
//         </View>
//       ) : feedbackList.length === 0 ? (
//         <View style={styles.center}>
//           <Text style={{ fontSize: 16 }}>No feedback available yet.</Text>
//         </View>
//       ) : (
//         <ScrollView style={{ padding: 12 }}>

//           {feedbackList.map((fb, index) => (
//             <View key={index} style={styles.card}>

//               {/* Company Info */}
//               <Text style={styles.companyLabel}>
//                 Company ID: {fb.CompanyId}
//               </Text>

//               {/* ===== Ratings Section ===== */}
//               <Text style={styles.section}>Ratings</Text>

//               <View style={styles.row}>
//                 <Text style={styles.key}>Professionalism</Text>
//                 <Text style={styles.badge}>{ratingText[fb.ProfessionalismRating]}</Text>
//               </View>

//               <View style={styles.row}>
//                 <Text style={styles.key}>Communication</Text>
//                 <Text style={styles.badge}>{ratingText[fb.CommunicationRating]}</Text>
//               </View>

//               <View style={styles.row}>
//                 <Text style={styles.key}>Punctuality</Text>
//                 <Text style={styles.badge}>{ratingText[fb.PunctualityRating]}</Text>
//               </View>

//               <View style={styles.row}>
//                 <Text style={styles.key}>Teamwork</Text>
//                 <Text style={styles.badge}>{ratingText[fb.TeamworkRating]}</Text>
//               </View>

//               <View style={styles.row}>
//                 <Text style={styles.key}>Initiative</Text>
//                 <Text style={styles.badge}>{ratingText[fb.InitiativeRating]}</Text>
//               </View>

//               {/* ===== Task Performance ===== */}
//               <Text style={styles.section}>Task Performance</Text>
//               <Text style={styles.value}>{fb.TaskPerformance}</Text>

//               {/* ===== Strengths ===== */}
//               <Text style={styles.section}>Strengths</Text>
//               <Text style={styles.value}>{fb.Strengths}</Text>

//               {/* ===== Weak Areas ===== */}
//               <Text style={styles.section}>Weak Areas</Text>
//               <Text style={styles.value}>{fb.WeakAreas}</Text>

//               {/* ===== Remarks ===== */}
//               <Text style={styles.section}>Overall Remarks</Text>
//               <Text style={styles.value}>{fb.OverallRemarks}</Text>

//               <Text style={styles.date}>
//                 Date: {fb.FeedbackDate?.substring(0, 10)}
//               </Text>

//             </View>
//           ))}

//         </ScrollView>
//       )}
//     </View>
//   );
// };

// export default StudentFeedbackDetailScreen;

// const styles = StyleSheet.create({
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 14,
//     borderBottomWidth: 1,
//     borderColor: "#ddd",
//     backgroundColor: "#f7f7f7"
//   },
//   headerTitle: {
//     flex: 1,
//     textAlign: "center",
//     fontWeight: "800",
//     fontSize: 18
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center"
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: "#e5e5e5",
//     elevation: 2
//   },
//   companyLabel: {
//     fontWeight: "700",
//     marginBottom: 8
//   },
//   section: {
//     marginTop: 12,
//     fontWeight: "800",
//     fontSize: 15
//   },
//   row: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 6
//   },
//   key: {
//     fontWeight: "600",
//     color: "#333"
//   },
//   badge: {
//     backgroundColor: "#E8F7EF",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 8,
//     color: "#1F7A43",
//     fontWeight: "700"
//   },
//   value: {
//     marginTop: 4,
//     color: "#444"
//   },
//   date: {
//     marginTop: 10,
//     fontStyle: "italic",
//     color: "#666"
//   }
// });





import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from "react-native";
import CompanyHeader from "../../components/CompanyHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "../../components/Config";

// ===== Radio Button Component =====
const RadioGroup = ({ options, selected, setSelected }) => (
  <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
    {options.map((opt) => (
      <TouchableOpacity
        key={opt.value}
        style={styles.radioWrapper}
        onPress={() => setSelected(opt.value)}
      >
        <View
          style={[
            styles.radioCircle,
            selected === opt.value && styles.radioCircleSelected,
          ]}
        >
          {selected === opt.value && <View style={styles.radioCircleFill} />}
        </View>
        <Text
          style={[
            styles.radioLabel,
            selected === opt.value && styles.radioLabelSelected,
          ]}
        >
          {opt.label}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);

// ===== Checkbox Component =====
const CheckBoxGroup = ({ options, selectedValues, setSelectedValues }) => {
  const toggle = (value) =>
    selectedValues.includes(value)
      ? setSelectedValues(selectedValues.filter((v) => v !== value))
      : setSelectedValues([...selectedValues, value]);

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          style={styles.checkboxWrapper}
          onPress={() => toggle(opt)}
        >
          <View
            style={[
              styles.checkboxBox,
              selectedValues.includes(opt) && styles.checkboxBoxSelected,
            ]}
          />
          <Text
            style={[
              styles.checkboxLabel,
              selectedValues.includes(opt) && styles.checkboxLabelSelected,
            ]}
          >
            {opt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const FeedbackScreen = ({ navigation, route }) => {
  const { appId, jobId, studentRegNo, studentName } = route.params;

  const [taskDone, setTaskDone] = useState(null);
  const [professionalism, setProfessionalism] = useState(null);
  const [communication, setCommunication] = useState(null);
  const [punctuality, setPunctuality] = useState(null);
  const [teamwork, setTeamwork] = useState(null);
  const [initiative, setInitiative] = useState(null);
  const [strengths, setStrengths] = useState([]);
  const [weakAreas, setWeakAreas] = useState([]);
  const [overallRemarks, setOverallRemarks] = useState("");

  const strengthsOptions = [
    "Technical Knowledge",
    "Team Player",
    "Problem Solving",
    "Creativity",
    "Adaptability",
  ];

  const weakAreasOptions = [
    "Time Management",
    "Communication",
    "Consistency",
    "Attention to Detail",
    "Confidence",
  ];

  const ratingOptions = [
    { label: "Strongly Disagree", value: 1 },
    { label: "Disagree", value: 2 },
    { label: "Neutral", value: 3 },
    { label: "Agree", value: 4 },
    { label: "Strongly Agree", value: 5 },
  ];

  const taskOptions = [
    { label: "Done", value: "Done" },
    { label: "Not Done", value: "Not Done" },
  ];

  const submitFeedback = async () => {
    if (
      taskDone === null ||
      professionalism === null ||
      communication === null ||
      punctuality === null ||
      teamwork === null ||
      initiative === null
    ) {
      Alert.alert("Error", "Please fill all required fields.");
      return;
    }

    try {
      const companyId = await AsyncStorage.getItem("companyId");
      const res = await fetch(`${BASE_URL}/api/task/companyfeedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          AppId: appId,
          JobInternId: jobId,
          StudentRegNo: studentRegNo,
          CompanyId: companyId,
          CompletionStatus: "completed",
          TaskPerformance: taskDone,
          ProfessionalismRating: professionalism,
          CommunicationRating: communication,
          PunctualityRating: punctuality,
          TeamworkRating: teamwork,
          InitiativeRating: initiative,
          Strengths: strengths.join(", "),
          WeakAreas: weakAreas.join(", "),
          OverallRemarks: overallRemarks,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        Alert.alert("Success", "Feedback submitted successfully.");
        navigation.goBack();
      } else {
        Alert.alert("Error", data.message || "Failed to submit feedback.");
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Network error.");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* ================= HEADER ================= */}
      <CompanyHeader
        navigation={navigation}
        title={`Feedback - ${studentName}`}
        showBack
      />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.heading}>Task Done</Text>
        <RadioGroup options={taskOptions} selected={taskDone} setSelected={setTaskDone} />

        <Text style={styles.heading}>Professionalism</Text>
        <RadioGroup options={ratingOptions} selected={professionalism} setSelected={setProfessionalism} />

        <Text style={styles.heading}>Communication</Text>
        <RadioGroup options={ratingOptions} selected={communication} setSelected={setCommunication} />

        <Text style={styles.heading}>Punctuality</Text>
        <RadioGroup options={ratingOptions} selected={punctuality} setSelected={setPunctuality} />

        <Text style={styles.heading}>Teamwork</Text>
        <RadioGroup options={ratingOptions} selected={teamwork} setSelected={setTeamwork} />

        <Text style={styles.heading}>Initiative</Text>
        <RadioGroup options={ratingOptions} selected={initiative} setSelected={setInitiative} />

        <Text style={styles.heading}>Strengths</Text>
        <CheckBoxGroup options={strengthsOptions} selectedValues={strengths} setSelectedValues={setStrengths} />

        <Text style={styles.heading}>Weak Areas</Text>
        <CheckBoxGroup options={weakAreasOptions} selectedValues={weakAreas} setSelectedValues={setWeakAreas} />

        <Text style={styles.heading}>Overall Remarks</Text>
        <TextInput
          placeholder="Overall comment"
          value={overallRemarks}
          onChangeText={setOverallRemarks}
          multiline
          style={styles.textArea}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={submitFeedback}>
          <Text style={styles.submitBtnText}>Submit Feedback</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  heading: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 15,
    color: "#222",
  },
  textArea: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    minHeight: 60,
    marginTop: 6,
    backgroundColor: "#fafafa",
    textAlignVertical: "top",
  },
  radioWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 4 },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#4AE9C8",
    justifyContent: "center",
    alignItems: "center",
  },
  radioCircleSelected: { borderColor: "#28a745" },
  radioCircleFill: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#28a745" },
  radioLabel: { marginLeft: 6, fontSize: 14, color: "#555", fontWeight: "500" },
  radioLabelSelected: { color: "#28a745", fontWeight: "700" },
  checkboxWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 6 },
  checkboxBox: { width: 20, height: 20, borderWidth: 2, borderColor: "#4AE9C8", borderRadius: 4 },
  checkboxBoxSelected: { backgroundColor: "#28a745", borderColor: "#28a745" },
  checkboxLabel: { marginLeft: 6, color: "#555", fontWeight: "500" },
  checkboxLabelSelected: { color: "#28a745", fontWeight: "700" },
  submitBtn: { backgroundColor: "#28a745", paddingVertical: 14, borderRadius: 10, marginVertical: 20, alignItems: "center" },
  submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});

export default FeedbackScreen;

