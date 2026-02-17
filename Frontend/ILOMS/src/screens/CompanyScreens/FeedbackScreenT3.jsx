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
const RadioGroup = ({ options, selected, setSelected }) => {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.toString()}
          style={styles.radioWrapper}
          onPress={() => setSelected(opt)}
        >
          <View
            style={[
              styles.radioCircle,
              selected === opt && styles.radioCircleSelected,
            ]}
          >
            {selected === opt && <View style={styles.radioCircleFill} />}
          </View>
          <Text
            style={[
              styles.radioLabel,
              selected === opt && styles.radioLabelSelected,
            ]}
          >
            {opt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// ===== Checkbox Component =====
const CheckBoxGroup = ({ options, selectedValues, setSelectedValues }) => {
  const toggle = (value) => {
    if (selectedValues.includes(value)) {
      setSelectedValues(selectedValues.filter((v) => v !== value));
    } else {
      setSelectedValues([...selectedValues, value]);
    }
  };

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

  const ratingsOptions = [1, 2, 3, 4, 5];

  const submitFeedback = async () => {
    if (
      // taskDone === null ||
      professionalism === null ||
      communication === null ||
      punctuality === null ||
      teamwork === null ||
      initiative === null
    ) {
      Alert.alert("Error", "Please fill all required fields and ratings.");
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
          // CompletionStatus: "completed",
          // TaskPerformance: taskDone,
          ProfessionalismRating: professionalism,
          CommunicationRating: communication,
          PunctualityRating: punctuality,
          TeamworkRating: teamwork,
          InitiativeRating: initiative,
          // Strengths: strengths.join(", "),
          // WeakAreas: weakAreas.join(", "),
          // OverallRemarks: overallRemarks,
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
      <CompanyHeader
        navigation={navigation}
        title={`Feedback - ${studentName}`}
        showBack
      />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* <Text style={styles.label}>Task Done</Text>
        <RadioGroup
          options={["Done", "Not Done"]}
          selected={taskDone}
          setSelected={setTaskDone}
        /> */}

        <Text style={styles.label}>TeamWork</Text>
        <RadioGroup
          options={ratingsOptions}
          selected={professionalism}
          setSelected={setProfessionalism}
        />

        <Text style={styles.label}>Communication</Text>
        <RadioGroup
          options={ratingsOptions}
          selected={communication}
          setSelected={setCommunication}
        />

        <Text style={styles.label}>Deadline Management</Text>
        <RadioGroup
          options={ratingsOptions}
          selected={punctuality}
          setSelected={setPunctuality}
        />

        <Text style={styles.label}>Development</Text>
        <RadioGroup
          options={ratingsOptions}
          selected={teamwork}
          setSelected={setTeamwork}
        />

        <Text style={styles.label}>EThics</Text>
        <RadioGroup
          options={ratingsOptions}
          selected={initiative}
          setSelected={setInitiative}
        />

        {/* <Text style={styles.label}>Strengths</Text>
        <CheckBoxGroup
          options={strengthsOptions}
          selectedValues={strengths}
          setSelectedValues={setStrengths}
        />

        <Text style={styles.label}>Weak Areas</Text>
        <CheckBoxGroup
          options={weakAreasOptions}
          selectedValues={weakAreas}
          setSelectedValues={setWeakAreas}
        />

        <Text style={styles.label}>Overall Remarks</Text>
        <TextInput
          placeholder="Overall comment"
          value={overallRemarks}
          onChangeText={setOverallRemarks}
          multiline
          style={styles.textArea}
        /> */}

        <TouchableOpacity style={styles.submitBtn} onPress={submitFeedback}>
          <Text style={styles.submitBtnText}>Submit Feedback</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  label: { fontWeight: "600", fontSize: 15, color: "#333", marginTop: 15 },
  textArea: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    minHeight: 50,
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

// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   StyleSheet,
//   Alert,
// } from "react-native";
// import CompanyHeader from "../../components/CompanyHeader";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import BASE_URL from "../../components/Config";

// // ===== Radio Button Component =====
// const RadioGroup = ({ options, selected, setSelected }) => (
//   <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
//     {options.map((opt) => (
//       <TouchableOpacity
//         key={opt.value}
//         style={styles.radioWrapper}
//         onPress={() => setSelected(opt.value)}
//       >
//         <View
//           style={[
//             styles.radioCircle,
//             selected === opt.value && styles.radioCircleSelected,
//           ]}
//         >
//           {selected === opt.value && <View style={styles.radioCircleFill} />}
//         </View>
//         <Text
//           style={[
//             styles.radioLabel,
//             selected === opt.value && styles.radioLabelSelected,
//           ]}
//         >
//           {opt.label}
//         </Text>
//       </TouchableOpacity>
//     ))}
//   </View>
// );

// // ===== Checkbox Component =====
// const CheckBoxGroup = ({ options, selectedValues, setSelectedValues }) => {
//   const toggle = (value) =>
//     selectedValues.includes(value)
//       ? setSelectedValues(selectedValues.filter((v) => v !== value))
//       : setSelectedValues([...selectedValues, value]);

//   return (
//     <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
//       {options.map((opt) => (
//         <TouchableOpacity
//           key={opt}
//           style={styles.checkboxWrapper}
//           onPress={() => toggle(opt)}
//         >
//           <View
//             style={[
//               styles.checkboxBox,
//               selectedValues.includes(opt) && styles.checkboxBoxSelected,
//             ]}
//           />
//           <Text
//             style={[
//               styles.checkboxLabel,
//               selectedValues.includes(opt) && styles.checkboxLabelSelected,
//             ]}
//           >
//             {opt}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );
// };

// const FeedbackScreen = ({ navigation, route }) => {
//   const { appId, jobId, studentRegNo, studentName } = route.params;

//   const [taskDone, setTaskDone] = useState(null);
//   const [professionalism, setProfessionalism] = useState(null);
//   const [communication, setCommunication] = useState(null);
//   const [punctuality, setPunctuality] = useState(null);
//   const [teamwork, setTeamwork] = useState(null);
//   const [initiative, setInitiative] = useState(null);
//   const [strengths, setStrengths] = useState([]);
//   const [weakAreas, setWeakAreas] = useState([]);
//   const [overallRemarks, setOverallRemarks] = useState("");

//   const strengthsOptions = [
//     "Technical Knowledge",
//     "Team Player",
//     "Problem Solving",
//     "Creativity",
//     "Adaptability",
//   ];

//   const weakAreasOptions = [
//     "Time Management",
//     "Communication",
//     "Consistency",
//     "Attention to Detail",
//     "Confidence",
//   ];

//   const ratingOptions = [
//     { label: "Strongly Disagree", value: 1 },
//     { label: "Disagree", value: 2 },
//     { label: "Neutral", value: 3 },
//     { label: "Agree", value: 4 },
//     { label: "Strongly Agree", value: 5 },
//   ];

//   const taskOptions = [
//     { label: "Done", value: "Done" },
//     { label: "Not Done", value: "Not Done" },
//   ];

//   const submitFeedback = async () => {
//     if (
//       taskDone === null ||
//       professionalism === null ||
//       communication === null ||
//       punctuality === null ||
//       teamwork === null ||
//       initiative === null
//     ) {
//       Alert.alert("Error", "Please fill all required fields.");
//       return;
//     }

//     try {
//       const companyId = await AsyncStorage.getItem("companyId");
//       const res = await fetch(`${BASE_URL}/api/task/companyfeedback`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           AppId: appId,
//           JobInternId: jobId,
//           StudentRegNo: studentRegNo,
//           CompanyId: companyId,
//           CompletionStatus: "completed",
//           TaskPerformance: taskDone,
//           ProfessionalismRating: professionalism,
//           CommunicationRating: communication,
//           PunctualityRating: punctuality,
//           TeamworkRating: teamwork,
//           InitiativeRating: initiative,
//           Strengths: strengths.join(", "),
//           WeakAreas: weakAreas.join(", "),
//           OverallRemarks: overallRemarks,
//         }),
//       });

//       const data = await res.json();
//       if (res.ok && data.success) {
//         Alert.alert("Success", "Feedback submitted successfully.");
//         navigation.goBack();
//       } else {
//         Alert.alert("Error", data.message || "Failed to submit feedback.");
//       }
//     } catch (err) {
//       console.log(err);
//       Alert.alert("Error", "Network error.");
//     }
//   };

//   return (
//     <View style={{ flex: 1, backgroundColor: "#fff" }}>
//       {/* ================= HEADER ================= */}
//       <CompanyHeader
//         navigation={navigation}
//         title={`Feedback - ${studentName}`}
//         showBack
//       />

//       <ScrollView contentContainerStyle={{ padding: 16 }}>
//         <Text style={styles.heading}>Task Done</Text>
//         <RadioGroup options={taskOptions} selected={taskDone} setSelected={setTaskDone} />

//         <Text style={styles.heading}>Professionalism</Text>
//         <RadioGroup options={ratingOptions} selected={professionalism} setSelected={setProfessionalism} />

//         <Text style={styles.heading}>Communication</Text>
//         <RadioGroup options={ratingOptions} selected={communication} setSelected={setCommunication} />

//         <Text style={styles.heading}>Punctuality</Text>
//         <RadioGroup options={ratingOptions} selected={punctuality} setSelected={setPunctuality} />

//         <Text style={styles.heading}>Teamwork</Text>
//         <RadioGroup options={ratingOptions} selected={teamwork} setSelected={setTeamwork} />

//         <Text style={styles.heading}>Initiative</Text>
//         <RadioGroup options={ratingOptions} selected={initiative} setSelected={setInitiative} />

//         <Text style={styles.heading}>Strengths</Text>
//         <CheckBoxGroup options={strengthsOptions} selectedValues={strengths} setSelectedValues={setStrengths} />

//         <Text style={styles.heading}>Weak Areas</Text>
//         <CheckBoxGroup options={weakAreasOptions} selectedValues={weakAreas} setSelectedValues={setWeakAreas} />

//         <Text style={styles.heading}>Overall Remarks</Text>
//         <TextInput
//           placeholder="Overall comment"
//           value={overallRemarks}
//           onChangeText={setOverallRemarks}
//           multiline
//           style={styles.textArea}
//         />

//         <TouchableOpacity style={styles.submitBtn} onPress={submitFeedback}>
//           <Text style={styles.submitBtnText}>Submit Feedback</Text>
//         </TouchableOpacity>
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   heading: {
//     fontSize: 16,
//     fontWeight: "700",
//     marginTop: 15,
//     color: "#222",
//   },
//   textArea: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 8,
//     padding: 10,
//     minHeight: 60,
//     marginTop: 6,
//     backgroundColor: "#fafafa",
//     textAlignVertical: "top",
//   },
//   radioWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 4 },
//   radioCircle: {
//     width: 24,
//     height: 24,
//     borderRadius: 12,
//     borderWidth: 2,
//     borderColor: "#4AE9C8",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   radioCircleSelected: { borderColor: "#28a745" },
//   radioCircleFill: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#28a745" },
//   radioLabel: { marginLeft: 6, fontSize: 14, color: "#555", fontWeight: "500" },
//   radioLabelSelected: { color: "#28a745", fontWeight: "700" },
//   checkboxWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 6 },
//   checkboxBox: { width: 20, height: 20, borderWidth: 2, borderColor: "#4AE9C8", borderRadius: 4 },
//   checkboxBoxSelected: { backgroundColor: "#28a745", borderColor: "#28a745" },
//   checkboxLabel: { marginLeft: 6, color: "#555", fontWeight: "500" },
//   checkboxLabelSelected: { color: "#28a745", fontWeight: "700" },
//   submitBtn: { backgroundColor: "#28a745", paddingVertical: 14, borderRadius: 10, marginVertical: 20, alignItems: "center" },
//   submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
// });

// export default FeedbackScreen;



// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   StyleSheet,
//   Alert,
// } from "react-native";
// import CompanyHeader from "../../components/CompanyHeader";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import BASE_URL from "../../components/Config";

// // ===== Radio Button Component =====
// const RadioGroup = ({ options, selected, setSelected }) => {
//   return (
//     <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
//       {options.map((opt) => (
//         <TouchableOpacity
//           key={opt.toString()}
//           style={styles.radioWrapper}
//           onPress={() => setSelected(opt)}
//         >
//           <View
//             style={[
//               styles.radioCircle,
//               selected === opt && styles.radioCircleSelected,
//             ]}
//           >
//             {selected === opt && <View style={styles.radioCircleFill} />}
//           </View>
//           <Text
//             style={[
//               styles.radioLabel,
//               selected === opt && styles.radioLabelSelected,
//             ]}
//           >
//             {opt}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );
// };

// // ===== Checkbox Component =====
// const CheckBoxGroup = ({ options, selectedValues, setSelectedValues }) => {
//   const toggle = (value) => {
//     if (selectedValues.includes(value)) {
//       setSelectedValues(selectedValues.filter((v) => v !== value));
//     } else {
//       setSelectedValues([...selectedValues, value]);
//     }
//   };

//   return (
//     <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
//       {options.map((opt) => (
//         <TouchableOpacity
//           key={opt}
//           style={styles.checkboxWrapper}
//           onPress={() => toggle(opt)}
//         >
//           <View
//             style={[
//               styles.checkboxBox,
//               selectedValues.includes(opt) && styles.checkboxBoxSelected,
//             ]}
//           />
//           <Text
//             style={[
//               styles.checkboxLabel,
//               selectedValues.includes(opt) && styles.checkboxLabelSelected,
//             ]}
//           >
//             {opt}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );
// };

// const FeedbackScreen = ({ navigation, route }) => {
//   const { appId, jobId, studentRegNo, studentName } = route.params;

//   const [taskDone, setTaskDone] = useState(null);
//   const [professionalism, setProfessionalism] = useState(null);
//   const [communication, setCommunication] = useState(null);
//   const [punctuality, setPunctuality] = useState(null);
//   const [teamwork, setTeamwork] = useState(null);
//   const [initiative, setInitiative] = useState(null);
//   const [strengths, setStrengths] = useState([]);
//   const [weakAreas, setWeakAreas] = useState([]);
//   const [overallRemarks, setOverallRemarks] = useState("");

//   const strengthsOptions = [
//     "Technical Knowledge",
//     "Team Player",
//     "Problem Solving",
//     "Creativity",
//     "Adaptability",
//   ];

//   const weakAreasOptions = [
//     "Time Management",
//     "Communication",
//     "Consistency",
//     "Attention to Detail",
//     "Confidence",
//   ];

//   const ratingsOptions = [1, 2, 3, 4, 5];

//   const submitFeedback = async () => {
//     if (
//       taskDone === null ||
//       professionalism === null ||
//       communication === null ||
//       punctuality === null ||
//       teamwork === null ||
//       initiative === null
//     ) {
//       Alert.alert("Error", "Please fill all required fields and ratings.");
//       return;
//     }

//     try {
//       const companyId = await AsyncStorage.getItem("companyId");
//       const res = await fetch(`${BASE_URL}/api/task/companyfeedback`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           AppId: appId,
//           JobInternId: jobId,
//           StudentRegNo: studentRegNo,
//           CompanyId: companyId,
//           CompletionStatus: "completed",
//           TaskPerformance: taskDone,
//           ProfessionalismRating: professionalism,
//           CommunicationRating: communication,
//           PunctualityRating: punctuality,
//           TeamworkRating: teamwork,
//           InitiativeRating: initiative,
//           Strengths: strengths.join(", "),
//           WeakAreas: weakAreas.join(", "),
//           OverallRemarks: overallRemarks,
//         }),
//       });

//       const data = await res.json();
//       if (res.ok && data.success) {
//         Alert.alert("Success", "Feedback submitted successfully.");
//         navigation.goBack();
//       } else {
//         Alert.alert("Error", data.message || "Failed to submit feedback.");
//       }
//     } catch (err) {
//       console.log(err);
//       Alert.alert("Error", "Network error.");
//     }
//   };

//   return (
//     <View style={{ flex: 1, backgroundColor: "#fff" }}>
//       <CompanyHeader
//         navigation={navigation}
//         title={`Feedback - ${studentName}`}
//         showBack
//       />
//       <ScrollView contentContainerStyle={{ padding: 16 }}>
//         <Text style={styles.label}>Task Done</Text>
//         <RadioGroup
//           options={["Done", "Not Done"]}
//           selected={taskDone}
//           setSelected={setTaskDone}
//         />

//         <Text style={styles.label}>Professionalism</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={professionalism}
//           setSelected={setProfessionalism}
//         />

//         <Text style={styles.label}>Communication</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={communication}
//           setSelected={setCommunication}
//         />

//         <Text style={styles.label}>Punctuality</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={punctuality}
//           setSelected={setPunctuality}
//         />

//         <Text style={styles.label}>Teamwork</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={teamwork}
//           setSelected={setTeamwork}
//         />

//         <Text style={styles.label}>Initiative</Text>
//         <RadioGroup
//           options={ratingsOptions}
//           selected={initiative}
//           setSelected={setInitiative}
//         />

//         <Text style={styles.label}>Strengths</Text>
//         <CheckBoxGroup
//           options={strengthsOptions}
//           selectedValues={strengths}
//           setSelectedValues={setStrengths}
//         />

//         <Text style={styles.label}>Weak Areas</Text>
//         <CheckBoxGroup
//           options={weakAreasOptions}
//           selectedValues={weakAreas}
//           setSelectedValues={setWeakAreas}
//         />

//         <Text style={styles.label}>Overall Remarks</Text>
//         <TextInput
//           placeholder="Overall comment"
//           value={overallRemarks}
//           onChangeText={setOverallRemarks}
//           multiline
//           style={styles.textArea}
//         />

//         <TouchableOpacity style={styles.submitBtn} onPress={submitFeedback}>
//           <Text style={styles.submitBtnText}>Submit Feedback</Text>
//         </TouchableOpacity>
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   label: { fontWeight: "600", fontSize: 15, color: "#333", marginTop: 15 },
//   textArea: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 8,
//     padding: 10,
//     minHeight: 50,
//     marginTop: 6,
//     backgroundColor: "#fafafa",
//     textAlignVertical: "top",
//   },
//   radioWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 4 },
//   radioCircle: {
//     width: 24,
//     height: 24,
//     borderRadius: 12,
//     borderWidth: 2,
//     borderColor: "#4AE9C8",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   radioCircleSelected: { borderColor: "#28a745" },
//   radioCircleFill: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#28a745" },
//   radioLabel: { marginLeft: 6, fontSize: 14, color: "#555", fontWeight: "500" },
//   radioLabelSelected: { color: "#28a745", fontWeight: "700" },
//   checkboxWrapper: { flexDirection: "row", alignItems: "center", marginRight: 15, marginTop: 6 },
//   checkboxBox: { width: 20, height: 20, borderWidth: 2, borderColor: "#4AE9C8", borderRadius: 4 },
//   checkboxBoxSelected: { backgroundColor: "#28a745", borderColor: "#28a745" },
//   checkboxLabel: { marginLeft: 6, color: "#555", fontWeight: "500" },
//   checkboxLabelSelected: { color: "#28a745", fontWeight: "700" },
//   submitBtn: { backgroundColor: "#28a745", paddingVertical: 14, borderRadius: 10, marginVertical: 20, alignItems: "center" },
//   submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
// });

// export default FeedbackScreen;
