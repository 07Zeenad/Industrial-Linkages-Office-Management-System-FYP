// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   ScrollView,
//   ActivityIndicator,
//   TouchableOpacity
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import BASE_URL from '../../components/Config';
// import { useRoute, useNavigation } from '@react-navigation/native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const InterneeScreen = () => {
//   const route = useRoute();
//   const navigation = useNavigation();

//   const { companyId, companyName } = route.params;

//   const [students, setStudents] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchStudents();
//   }, []);

//   const fetchStudents = async () => {
//     try {
//       const response = await fetch(`${BASE_URL}/api/AD/company/joinedstudents/${companyId}`);
//       const text = await response.text();
//       const json = text ? JSON.parse(text) : {};
//       setStudents(json.data || []);
//     } catch (e) {
//       console.log(e);
//       alert("Failed to load students");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>

//       {/* HEADER */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#333" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Internees - {companyName}</Text>
//         <View style={{ width: 30 }} />
//       </View>

//       {loading ? (
//         <View style={styles.loadingBox}>
//           <ActivityIndicator size="large" color="#007bff" />
//           <Text>Loading Students...</Text>
//         </View>
//       ) : (
//         <ScrollView style={styles.container}>
//           {students.length === 0 ? (
//             <Text style={styles.noText}>No joined students found.</Text>
//           ) : (
//             students.map((s, i) => (
//               <View key={i} style={styles.card}>
//                 <View style={styles.row}>

//                   {/* IMAGE FETCH SAME AS PORTFOLIO SCREEN */}
//                   {s.s_profilepic ? (
//                     <Image
//                       source={{
//                         uri: `${BASE_URL}${
//                           s.s_profilepic.startsWith("/") ? "" : "/"
//                         }${s.s_profilepic}`
//                       }}
//                       style={styles.pic}
//                     />
//                   ) : (
//                     <View style={[styles.pic, { backgroundColor: '#ccc' }]} />
//                   )}

//                   <View style={{ marginLeft: 12 }}>
//                     <Text style={styles.name}>{s.FullName}</Text>
//                     <Text style={styles.info}>📧 {s.s_email}</Text>
//                     <Text style={styles.info}>📌 {s.jobintern_title}</Text>
//                     <Text style={styles.info}>
//                       ✔ Joined: {s.joining_date?.split("T")[0]}
//                     </Text>
//                   </View>
//                 </View>
//               </View>
//             ))
//           )}
//         </ScrollView>
//       )}
//     </SafeAreaView>
//   );
// };

// export default InterneeScreen;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: "#fff" },

//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 14,
//     paddingHorizontal: 16,
//     backgroundColor: "#f9f9f9",
//     borderBottomWidth: 1,
//     borderColor: "#ddd",
//   },
//   headerTitle: {
//     flex: 1,
//     textAlign: "center",
//     fontSize: 19,
//     fontWeight: "700",
//   },

//   loadingBox: { flex: 1, justifyContent: "center", alignItems: "center" },

//   container: { padding: 14 },

//   card: {
//     backgroundColor: "#fff",
//     padding: 14,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "#eee",
//     elevation: 2,
//     marginBottom: 12,
//   },

//   row: { flexDirection: "row", alignItems: "center" },

//   pic: { width: 60, height: 60, borderRadius: 30 },

//   name: { fontSize: 16, fontWeight: "bold", color: "#007bff" },

//   info: { fontSize: 13, color: "#444", marginTop: 2 },

//   noText: { textAlign: "center", marginTop: 30, fontSize: 14, color: "#888" },
// });


// import React, { useEffect, useState } from 'react';
// import {
//   View, Text, StyleSheet, Image, ScrollView,
//   ActivityIndicator, TouchableOpacity
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import BASE_URL from '../../components/Config';
// import { useRoute, useNavigation } from '@react-navigation/native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const InterneeScreen = () => {
//   const route = useRoute();
//   const navigation = useNavigation();
//   const { companyId, companyName } = route.params;

//   const [students, setStudents] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchStudents();
//   }, []);

//   const fetchStudents = async () => {
//     try {
//       const response = await fetch(
//         `${BASE_URL}/api/task/joinedstudents/sorted/${companyId}`
//       );
//       const text = await response.text();
//       const json = text ? JSON.parse(text) : {};
//       setStudents(json.data || []);
//     } catch (e) {
//       console.log(e);
//       alert("Failed to load students");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderStars = (rating) => {
//     rating = rating ?? 0; // fallback if null
//     const stars = [];
//     const full = Math.floor(rating);
//     const half = rating - full >= 0.5;

//     for (let i = 0; i < full; i++)
//       stars.push(<Icon key={i} name="star" size={18} color="#FFD700" />);

//     if (half)
//       stars.push(<Icon key="half" name="star-half" size={18} color="#FFD700" />);

//     while (stars.length < 5)
//       stars.push(<Icon key={stars.length} name="star-border" size={18} color="#FFD700" />);

//     return stars;
//   };

//   return (
//     <SafeAreaView style={styles.wrapper}>
//       {/* HEADER */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-back" size={26} color="#333" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Internees - {companyName}</Text>
//         <View style={{ width: 30 }} />
//       </View>

//       {loading ? (
//         <View style={styles.loadingBox}>
//           <ActivityIndicator size="large" color="#007bff" />
//           <Text>Loading Students...</Text>
//         </View>
//       ) : (
//         <ScrollView style={styles.container}>
//           {students.length === 0 ? (
//             <Text style={styles.noText}>No joined students found.</Text>
//           ) : (
//             students.map((s, i) => (
//               <View key={i} style={styles.card}>
//                 <View style={styles.row}>
//                   {/* Profile */}
//                   {s.s_profilepic ? (
//                     <Image
//                       source={{ uri: `${BASE_URL}${s.s_profilepic}` }}
//                       style={styles.pic}
//                     />
//                   ) : (
//                     <View style={[styles.pic, { backgroundColor: '#ccc' }]} />
//                   )}

//                   <View style={{ marginLeft: 12, flex: 1 }}>
//                     <Text style={styles.name}>{s.St_firstname}</Text>
//                     <Text style={styles.info}>📧 {s.s_email || "N/A"}</Text>
//                     <Text style={styles.info}>📌 {s.jobintern_title || "N/A"}</Text>
//                     <Text style={styles.info}>✔ Joined: {s.JoiningDate?.split("T")[0]}</Text>

//                     <View style={styles.ratingRow}>
//                       {renderStars(s.AvgRating)}
//                       <Text style={styles.ratingText}> {(s.AvgRating ?? 0).toFixed(1)}/5</Text>
//                     </View>

//                     <TouchableOpacity
//                       style={styles.btn}
//                       onPress={() =>
//                         navigation.navigate("StudentFeedbackDetailScreen", {
//                           appId: s.app_id,
//                           jobInternId: s.jobintern_id,
//                           studentRegNo: s.Reg_No,
//                           companyId: companyId,
//                           studentName: s.St_firstname
//                         })
//                       }
//                     >
//                       <Text style={styles.btnText}>View Feedback</Text>
//                     </TouchableOpacity>
//                   </View>
//                 </View>
//               </View>
//             ))
//           )}
//         </ScrollView>
//       )}
//     </SafeAreaView>
//   );
// };

// export default InterneeScreen;

// const styles = StyleSheet.create({
//   wrapper: { flex: 1, backgroundColor: "#fff" },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 14,
//     paddingHorizontal: 16,
//     backgroundColor: "#f5f5f5",
//     borderBottomWidth: 1,
//     borderColor: "#ddd",
//   },
//   headerTitle: { flex: 1, textAlign: "center", fontSize: 19, fontWeight: "700" },
//   loadingBox: { flex: 1, justifyContent: "center", alignItems: "center" },
//   container: { padding: 14 },
//   card: {
//     backgroundColor: "#fff",
//     padding: 14,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "#eee",
//     elevation: 2,
//     marginBottom: 12,
//   },
//   row: { flexDirection: "row", alignItems: "center" },
//   pic: { width: 60, height: 60, borderRadius: 30 },
//   name: { fontSize: 16, fontWeight: "bold", color: "#007bff" },
//   info: { fontSize: 13, color: "#444", marginTop: 2 },
//   ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
//   ratingText: { fontSize: 13, fontWeight: "bold", color: "#444", marginLeft: 4 },
//   btn: {
//     marginTop: 10,
//     backgroundColor: "#ff9800",
//     paddingVertical: 8,
//     borderRadius: 6,
//     alignItems: "center"
//   },
//   btnText: { color: "#fff", fontWeight: "700" },
//   noText: { textAlign: "center", marginTop: 30, fontSize: 14, color: "#888" },
// });



import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Image, ScrollView,
  ActivityIndicator, TouchableOpacity
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import BASE_URL from '../../components/Config';
import { useRoute, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

const InterneeScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { companyId, companyName } = route.params;

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/api/task/joinedstudents/sorted/${companyId}`
      );
      const text = await response.text();
      const json = text ? JSON.parse(text) : {};
      setStudents(json.data || []);
    } catch (e) {
      console.log(e);
      alert("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    rating = rating ?? 0; // fallback if null
    const stars = [];
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;

    for (let i = 0; i < full; i++)
      stars.push(<Icon key={i} name="star" size={18} color="#FFD700" />);

    if (half)
      stars.push(<Icon key="half" name="star-half" size={18} color="#FFD700" />);

    while (stars.length < 5)
      stars.push(<Icon key={stars.length} name="star-border" size={18} color="#FFD700" />);

    return stars;
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Internees - {companyName}</Text>
        <View style={{ width: 30 }} />
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#007bff" />
          <Text>Loading Students...</Text>
        </View>
      ) : (
        <ScrollView style={styles.container}>
          {students.length === 0 ? (
            <Text style={styles.noText}>No joined students found.</Text>
          ) : (
            students.map((s, i) => (
              <View key={i} style={styles.card}>
                <View style={styles.row}>
                  {/* Profile */}
                  {s.s_profilepic ? (
                    <Image
                      source={{ uri: `${BASE_URL}${s.s_profilepic}` }}
                      style={styles.pic}
                    />
                  ) : (
                    <View style={[styles.pic, { backgroundColor: '#ccc' }]} />
                  )}

                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={styles.name}>{s.St_firstname}</Text>
                    <Text style={styles.info}>📧 {s.s_email || "N/A"}</Text>
                    <Text style={styles.info}>📌 {s.jobintern_title || "N/A"}</Text>
                    <Text style={styles.info}>✔ Joined: {s.JoiningDate?.split("T")[0]}</Text>

                    <View style={styles.ratingRow}>
                      {renderStars(s.AvgRating)}
                      <Text style={styles.ratingText}> {(s.AvgRating ?? 0).toFixed(1)}/5</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.btn}
                      onPress={() =>
                        navigation.navigate("StudentFeedbackDetailScreen", {
                          appId: s.app_id,
                          jobInternId: s.jobintern_id,
                          studentRegNo: s.Reg_No,
                          companyId: companyId,
                          studentName: s.St_firstname
                        })
                      }
                    >
                      <Text style={styles.btnText}>View Feedback</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default InterneeScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#f5f5f5",
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 19, fontWeight: "700" },
  loadingBox: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: 14 },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#eee",
    elevation: 2,
    marginBottom: 12,
  },
  row: { flexDirection: "row", alignItems: "center" },
  pic: { width: 60, height: 60, borderRadius: 30 },
  name: { fontSize: 16, fontWeight: "bold", color: "#007bff" },
  info: { fontSize: 13, color: "#444", marginTop: 2 },
  ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  ratingText: { fontSize: 13, fontWeight: "bold", color: "#444", marginLeft: 4 },
  btn: {
    marginTop: 10,
    backgroundColor: "#ff9800",
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center"
  },
  btnText: { color: "#fff", fontWeight: "700" },
  noText: { textAlign: "center", marginTop: 30, fontSize: 14, color: "#888" },
});
