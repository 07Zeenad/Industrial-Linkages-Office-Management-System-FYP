// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   Image,
//   ScrollView,
//   StyleSheet,
//   ActivityIndicator,
//   Alert,
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import BASE_URL from "../../components/Config";
// import CompanyHeader from "../../components/CompanyHeader";

// const StudentCertificateScreen = ({ navigation }) => {
//   const [loading, setLoading] = useState(true);
//   const [certificateData, setCertificateData] = useState(null);

//   useEffect(() => {
//     fetchCertificate();
//   }, []);

//   const fetchCertificate = async () => {
//     try {
//       const storedUser = await AsyncStorage.getItem("userData");
//       const user = storedUser ? JSON.parse(storedUser) : null;

//       if (!user?.Reg_No) {
//         Alert.alert("Error", "Student registration number not found.");
//         setLoading(false);
//         return;
//       }

//       const res = await fetch(`${BASE_URL}/api/student/template-by-student/${user.Reg_No}`);
//       const data = await res.json();

//       if (!data) {
//         Alert.alert("No Certificate", "No completed internship found.");
//       } else {
//         setCertificateData({
//           ...data,
//           company_logo: data.company_logo
//             ? `${BASE_URL}${data.company_logo.replace(/\\/g, "/")}`
//             : null,
//         });
//       }
//     } catch (err) {
//       console.log(err);
//       Alert.alert("Error", "Failed to fetch certificate data.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading)
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#4AE9C8" />
//         <Text style={{ marginTop: 10 }}>Loading certificate...</Text>
//       </View>
//     );

//   if (!certificateData)
//     return (
//       <View style={styles.center}>
//         <Text>No certificate data available.</Text>
//       </View>
//     );

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <CompanyHeader
//         navigation={navigation}
//         logo={certificateData.company_logo}
//         title="Certificate Preview"
//         showBack
//       />

//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         {/* Company Logo */}
//         {certificateData.company_logo && (
//           <Image
//             source={{ uri: certificateData.company_logo }}
//             style={styles.companyLogo}
//             resizeMode="contain"
//           />
//         )}

//         {/* Certificate Card */}
//         <View style={styles.certificateCard}>
//           <Text style={styles.certTitle}>Certificate of Internship</Text>
//           <Text style={styles.certText}>This is to certify that</Text>
//           <Text style={styles.studentName}>{certificateData.student_name}</Text>
//           <Text style={styles.certText}>has successfully completed the internship on</Text>
//           <Text style={styles.internshipTitle}>{certificateData.internship_title}</Text>
//           <Text style={styles.certText}>
//             from {certificateData.joining_date ? new Date(certificateData.joining_date).toLocaleDateString() : "N/A"} 
//             to {certificateData.end_date ? new Date(certificateData.end_date).toLocaleDateString() : "N/A"}
//           </Text>
//           <Text style={[styles.certText, { marginTop: 20 }]}>
//             Company: {certificateData.company_name}
//           </Text>
//         </View>
//       </ScrollView>
//     </View>
//   );
// };

// export default StudentCertificateScreen;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   scrollContainer: { padding: 16, alignItems: "center" },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },

//   companyLogo: { width: 120, height: 80, marginBottom: 16 },

//   certificateCard: {
//     width: "100%",
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 12,
//     padding: 20,
//     backgroundColor: "#f9f9f9",
//     alignItems: "center",
//   },
//   certTitle: { fontSize: 20, fontWeight: "700", marginBottom: 12, color: "#222" },
//   certText: { fontSize: 14, textAlign: "center", marginTop: 6, color: "#555" },
//   studentName: { fontSize: 18, fontWeight: "700", marginTop: 8, color: "#000" },
//   internshipTitle: { fontSize: 16, fontWeight: "600", marginTop: 6, color: "#333" },
// });

import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "../../components/Config";
import CompanyHeader from "../../components/CompanyHeader";

const StudentCertificateScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [certificateData, setCertificateData] = useState(null);

  useEffect(() => {
    fetchCertificate();
  }, []);

  const formatDate = (d) => {
    if (!d) return "N/A";
    try { return new Date(d).toDateString(); } catch { return "N/A"; }
  };

  const fetchCertificate = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user?.Reg_No) {
        Alert.alert("Error", "Student registration number not found.");
        return;
      }

      const res = await fetch(`${BASE_URL}/api/student/template-by-student/${user.Reg_No}`);
      if (!res.ok) {
        Alert.alert("No Certificate", "No issued certificate found yet.");
        return;
      }

      const data = await res.json();
      setCertificateData({
        ...data,
        company_logo: data.company_logo
          ? `${BASE_URL}${data.company_logo.replace(/\\/g, "/")}`
          : null,
      });
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Failed to fetch certificate data.");
    } finally {
      setLoading(false);
    }
  };

  const gradeOk = useMemo(() => {
    return !!(certificateData?.internship_grade && String(certificateData.internship_grade).trim().length > 0);
  }, [certificateData]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1BA889" />
        <Text style={{ marginTop: 10, color: "#666" }}>Loading certificate...</Text>
      </View>
    );
  }

  if (!certificateData) {
    return (
      <View style={styles.center}>
        <Text>No certificate data available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CompanyHeader
        navigation={navigation}
        logo={certificateData.company_logo}
        title="My Certificate"
        showBack
      />

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.certificatePaper}>
          {/* Top branding row */}
          <View style={styles.topRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.companyName}>{certificateData.company_name}</Text>
              <Text style={styles.subLine}>Internship Completion Certificate</Text>
            </View>

            {certificateData.company_logo ? (
              <Image
                source={{ uri: certificateData.company_logo }}
                style={styles.companyLogo}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.logoPlaceholder}>
                <Text style={{ color: "#999", fontSize: 10 }}>LOGO</Text>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          {/* Title */}
          <Text style={styles.certTitle}>Certificate of Completion</Text>
          <Text style={styles.certId}>
            Reference: <Text style={{ fontWeight: "800" }}>APP-{certificateData.app_id}</Text>
          </Text>

          {/* Body */}
          <Text style={styles.textCenter}>This is to certify that</Text>

          <Text style={styles.studentName}>{certificateData.student_name}</Text>

          <Text style={styles.textCenter}>
            (Registration No: <Text style={{ fontWeight: "800" }}>{certificateData.reg_no}</Text>)
          </Text>

          <Text style={[styles.textCenter, { marginTop: 10 }]}>
            has successfully completed the internship titled
          </Text>

          <Text style={styles.internshipTitle}>{certificateData.internship_title}</Text>

          <Text style={[styles.textCenter, { marginTop: 10 }]}>
            for the duration from{" "}
            <Text style={{ fontWeight: "800" }}>{formatDate(certificateData.joining_date)}</Text>
            {" "}to{" "}
            <Text style={{ fontWeight: "800" }}>{formatDate(certificateData.end_date)}</Text>.
          </Text>

          {/* Grade row */}
          <View style={styles.gradeRow}>
            <Text style={styles.gradeLabel}>Internship Grade</Text>
            <View style={[styles.gradeChip, !gradeOk && { backgroundColor: "#999" }]}>
              <Text style={styles.gradeChipText}>
                {gradeOk ? String(certificateData.internship_grade) : "N/A"}
              </Text>
            </View>
          </View>

          {/* Remarks */}
          {!!certificateData.internship_remarks && (
            <View style={styles.remarksBox}>
              <Text style={styles.remarksTitle}>Remarks</Text>
              <Text style={styles.remarksText}>{String(certificateData.internship_remarks)}</Text>
            </View>
          )}

          {/* Footer */}
          {/* <View style={styles.signatureRow}>
            <View style={styles.signatureBlock}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureText}>Company Representative</Text>
            </View>

            <View style={styles.signatureBlock}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureText}>Assistant Director / Admin</Text>
            </View>
          </View> */}

          <Text style={styles.issueDate}>
            Issue Date: {certificateData.certificate_issue_date ? formatDate(certificateData.certificate_issue_date) : "N/A"}
          </Text>
        </View>

        <View style={{ height: 18 }} />
      </ScrollView>
    </View>
  );
};

export default StudentCertificateScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { padding: 16 },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  certificatePaper: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },

  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  companyName: { fontSize: 16, fontWeight: "900", color: "#111" },
  subLine: { fontSize: 12, color: "#666", marginTop: 2 },

  companyLogo: { width: 92, height: 52 },
  logoPlaceholder: {
    width: 92, height: 52,
    borderWidth: 1, borderColor: "#eee",
    borderRadius: 10,
    alignItems: "center", justifyContent: "center",
    backgroundColor: "#fafafa",
  },

  divider: { height: 1, backgroundColor: "#eee", marginVertical: 14 },

  certTitle: { textAlign: "center", fontSize: 20, fontWeight: "900", color: "#111" },
  certId: { textAlign: "center", fontSize: 12, color: "#666", marginTop: 6 },

  textCenter: { textAlign: "center", fontSize: 13, color: "#444", marginTop: 10, lineHeight: 18 },
  studentName: { textAlign: "center", fontSize: 18, fontWeight: "900", color: "#111", marginTop: 10 },
  internshipTitle: { textAlign: "center", fontSize: 15, fontWeight: "800", color: "#222", marginTop: 8 },

  gradeRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#F4F6F8",
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  gradeLabel: { fontSize: 13, fontWeight: "800", color: "#111" },
  gradeChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#1BA889",
  },
  gradeChipText: { color: "#fff", fontWeight: "900" },

  remarksBox: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E9EEF2",
    backgroundColor: "#fff",
    padding: 12,
  },
  remarksTitle: { fontSize: 12, fontWeight: "900", color: "#111", marginBottom: 6 },
  remarksText: { fontSize: 12, color: "#444", lineHeight: 18 },

  signatureRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 18, gap: 14 },
  signatureBlock: { flex: 1, alignItems: "center" },
  signatureLine: { height: 1, backgroundColor: "#111", width: "100%", opacity: 0.4, marginBottom: 8 },
  signatureText: { fontSize: 12, color: "#555", fontWeight: "700" },

  issueDate: { textAlign: "center", marginTop: 16, fontSize: 11, color: "#777" },
});
