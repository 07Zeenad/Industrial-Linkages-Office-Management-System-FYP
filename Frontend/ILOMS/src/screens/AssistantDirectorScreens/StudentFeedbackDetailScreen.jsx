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




import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/MaterialIcons";
import BASE_URL from "../../components/Config";
import { useNavigation, useRoute } from "@react-navigation/native";

const StudentFeedbackDetailScreen = () => {

  const route = useRoute();
  const navigation = useNavigation();

  const { studentRegNo, studentName } = route.params;

  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Rating Text Map
  const ratingText = {
    1: "Strongly Disagree",
    2: "Disagree",
    3: "Neutral",
    4: "Agree",
    5: "Strongly Agree"
  };

  useEffect(() => { load(); }, []);
const stored =  AsyncStorage.getItem('companyId');
  const load = async () => {
    try {
      const res = await fetch(
        `${BASE_URL}/api/task/studentfeedback/${studentRegNo}`
      );

      const json = await res.json();
      setFeedbackList(json.data || []);

    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>

      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Feedback - {studentName}</Text>

        <View style={{ width: 30 }} />
      </View>

      {/* ===== BODY ===== */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#007bff" />
        </View>
      ) : feedbackList.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ fontSize: 16 }}>No feedback available yet.</Text>
        </View>
      ) : (
        <ScrollView style={{ padding: 12 }}>

          {feedbackList.map((fb, index) => (
            <View key={index} style={styles.card}>

              {/* Company Info */}
              <Text style={styles.companyLabel}>
                Company ID: {fb.CompanyId}
              </Text>

              {/* ===== Ratings Section ===== */}
              {/* <Text style={styles.section}>Ratings</Text> */}

              <View style={styles.row}>
                <Text style={styles.key}>Team Work</Text>
                <Text style={styles.badge}>{fb.ProfessionalismRating}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.key}>Communication</Text>
                <Text style={styles.badge}>{fb.CommunicationRating}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.key}>Deadline Management</Text>
                <Text style={styles.badge}>{fb.PunctualityRating}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.key}>Development</Text>
                <Text style={styles.badge}>{fb.TeamworkRating}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.key}>Ethics</Text>
                <Text style={styles.badge}>{fb.InitiativeRating}</Text>
              </View>

            
              <Text style={styles.date}>
                Date: {fb.FeedbackDate?.substring(0, 10)}
              </Text>

            </View>
          ))}

        </ScrollView>
      )}
    </View>
  );
};

export default StudentFeedbackDetailScreen;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f7f7f7"
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontWeight: "800",
    fontSize: 18
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    elevation: 2
  },
  companyLabel: {
    fontWeight: "700",
    marginBottom: 8
  },
  section: {
    marginTop: 12,
    fontWeight: "800",
    fontSize: 15
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6
  },
  key: {
    fontWeight: "600",
    color: "#333"
  },
  badge: {
    backgroundColor: "#E8F7EF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    color: "#1F7A43",
    fontWeight: "700"
  },
  value: {
    marginTop: 4,
    color: "#444"
  },
  date: {
    marginTop: 10,
    fontStyle: "italic",
    color: "#666"
  }
});


