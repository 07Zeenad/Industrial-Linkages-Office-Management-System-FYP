// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   Image,
//   TouchableOpacity,
//   StyleSheet,
//   ActivityIndicator,
//   Alert,
//   ScrollView,
// } from "react-native";
// import BASE_URL from "../../components/Config";
// import CompanyHeader from "../../components/CompanyHeader";

// const CertificatePreview = ({ route, navigation }) => {
//   const { appId } = route.params;
//   const [loading, setLoading] = useState(true);
//   const [certificateData, setCertificateData] = useState(null);
//   const [issuing, setIssuing] = useState(false);

//   useEffect(() => {
//     fetchCertificateData();
//   }, []);

//   // ================= Fetch Certificate Template =================
//   const fetchCertificateData = async () => {
//     try {
//       const res = await fetch(`${BASE_URL}/api/certificate/template/${appId}`);
//       const data = await res.json();
//       if (res.ok) {
//         setCertificateData({
//           ...data,
//           company_logo: data.company_logo
//             ? `${BASE_URL}${data.company_logo.replace(/\\/g, "/")}`
//             : null,
//         });
//       } else {
//         Alert.alert("Error", "Failed to load certificate template");
//       }
//     } catch (err) {
//       console.log(err);
//       Alert.alert("Error", "Network error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ================= Issue Certificate =================
//   const issueCertificate = async () => {
//     setIssuing(true);
//     try {
//       const res = await fetch(`${BASE_URL}/api/certificate/submit/${appId}`, {
//         method: "POST",
//       });
//       const data = await res.json();
//       if (res.ok && data.success) {
//         Alert.alert("Success", data.message, [
//           { text: "OK", onPress: () => navigation.goBack() },
//         ]);
//       } else {
//         Alert.alert("Error", data.message || "Failed to issue certificate");
//       }
//     } catch (err) {
//       console.log(err);
//       Alert.alert("Error", "Network error");
//     } finally {
//       setIssuing(false);
//     }
//   };

//   if (loading)
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#4AE9C8" />
//       </View>
//     );

//   if (!certificateData)
//     return (
//       <View style={styles.center}>
//         <Text>No certificate data available.</Text>
//       </View>
//     );

//   const canIssue =
//     certificateData.completion_status === "completed" &&
//     !certificateData.certificate_issued;

//   return (
//     <View style={styles.container}>
//       <CompanyHeader
//         navigation={navigation}
//         logo={certificateData.company_logo}
//         title="Certificate Preview"
//         showBack
//       />

//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         {certificateData.company_logo && (
//           <Image
//             source={{ uri: certificateData.company_logo }}
//             style={styles.companyLogo}
//             resizeMode="contain"
//           />
//         )}

//         <View style={styles.certificateCard}>
//           <Text style={styles.certTitle}>Certificate of Internship</Text>

//           <Text style={styles.certText}>This is to certify that</Text>

//           <Text style={styles.studentName}>{certificateData.student_name}</Text>

//           <Text style={styles.certText}>has successfully completed the internship on</Text>

//           <Text style={styles.internshipTitle}>{certificateData.internship_title}</Text>

//           <Text style={styles.certText}>
//             from {certificateData.joining_date} to {certificateData.end_date}
//           </Text>

//           <Text style={[styles.certText, { marginTop: 20 }]}>
//             Company: {certificateData.company_name}
//           </Text>
//         </View>

//         <TouchableOpacity
//           style={[styles.issueBtn, { backgroundColor: canIssue ? "#6f42c1" : "#ccc" }]}
//           disabled={!canIssue || issuing}
//           onPress={issueCertificate}
//         >
//           {issuing ? <ActivityIndicator color="#fff" /> : <Text style={styles.issueBtnText}>Issue Certificate</Text>}
//         </TouchableOpacity>

//         {!canIssue && (
//           <Text style={styles.notice}>Certificate already issued or internship not completed.</Text>
//         )}
//       </ScrollView>
//     </View>
//   );
// };

// export default CertificatePreview;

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

//   issueBtn: { marginTop: 24, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, width: "80%", alignItems: "center" },
//   issueBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },

//   notice: { marginTop: 12, color: "red", fontSize: 12, textAlign: "center" },
// });



import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import BASE_URL from "../../components/Config";
import CompanyHeader from "../../components/CompanyHeader";

const CertificatePreview = ({ route, navigation }) => {
  const { appId } = route.params;

  const [loading, setLoading] = useState(true);
  const [certificateData, setCertificateData] = useState(null);
  const [issuing, setIssuing] = useState(false);

  useEffect(() => {
    fetchCertificateData();
  }, []);

  const formatDate = (d) => {
    if (!d) return "N/A";
    try {
      return new Date(d).toDateString();
    } catch {
      return "N/A";
    }
  };

  const fetchCertificateData = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/certificate/template/${appId}`);
      const data = await res.json();

      if (res.ok) {
        setCertificateData({
          ...data,
          company_logo: data.company_logo
            ? `${BASE_URL}${data.company_logo.replace(/\\/g, "/")}`
            : null,
        });
      } else {
        Alert.alert("Error", data?.message || "Failed to load certificate template");
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Network error");
    } finally {
      setLoading(false);
    }
  };

  const issueCertificate = async () => {
    setIssuing(true);
    try {
      const res = await fetch(`${BASE_URL}/api/certificate/submit/${appId}`, {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        Alert.alert("Success", data.message, [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert("Error", data.message || "Failed to issue certificate");
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Network error");
    } finally {
      setIssuing(false);
    }
  };

  const completionOk = useMemo(() => {
    return (certificateData?.completion_status || "").toLowerCase() === "completed";
  }, [certificateData]);

  const gradeOk = useMemo(() => {
    return !!(certificateData?.internship_grade && String(certificateData.internship_grade).trim().length > 0);
  }, [certificateData]);

  const canIssue = useMemo(() => {
    return completionOk && gradeOk && !certificateData?.certificate_issued;
  }, [completionOk, gradeOk, certificateData]);

  const issueReason = useMemo(() => {
    if (!certificateData) return "";
    if (!completionOk) return "Internship not completed.";
    if (!gradeOk) return "Grade missing. Add completion feedback first.";
    if (certificateData.certificate_issued) return "Certificate already issued.";
    return "";
  }, [certificateData, completionOk, gradeOk]);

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
        title="Certificate Preview"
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
            Reference: <Text style={{ fontWeight: "800" }}>APP-{appId}</Text>
          </Text>

          {/* Body */}
          <Text style={styles.textCenter}>
            This is to certify that
          </Text>

          <Text style={styles.studentName}>
            {certificateData.student_name}
          </Text>

          <Text style={styles.textCenter}>
            (Registration No: <Text style={{ fontWeight: "800" }}>{certificateData.reg_no}</Text>)
          </Text>

          <Text style={[styles.textCenter, { marginTop: 10 }]}>
            has successfully completed the internship titled
          </Text>

          <Text style={styles.internshipTitle}>
            {certificateData.internship_title}
          </Text>

          <Text style={[styles.textCenter, { marginTop: 10 }]}>
            for the duration from{" "}
            <Text style={{ fontWeight: "800" }}>{formatDate(certificateData.joining_date)}</Text>
            {" "}to{" "}
            <Text style={{ fontWeight: "800" }}>{formatDate(certificateData.end_date)}</Text>.
          </Text>

          {/* Grade row */}
          <View style={styles.gradeRow}>
            <Text style={styles.gradeLabel}>Internship Grade</Text>
            <View style={styles.gradeChip}>
              <Text style={styles.gradeChipText}>
                {certificateData.internship_grade ? String(certificateData.internship_grade) : "N/A"}
              </Text>
            </View>
          </View>

          {/* Optional remarks (short) */}
          {!!certificateData.internship_remarks && (
            <View style={styles.remarksBox}>
              <Text style={styles.remarksTitle}>Remarks</Text>
              <Text style={styles.remarksText}>
                {String(certificateData.internship_remarks)}
              </Text>
            </View>
          )}

          {/* Footer signatures */}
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
            Issue Date: {certificateData.certificate_issue_date ? formatDate(certificateData.certificate_issue_date) : "Not issued yet"}
          </Text>
        </View>

        {/* Issue Button */}
        <TouchableOpacity
          style={[styles.issueBtn, { backgroundColor: canIssue ? "#1BA889" : "#cfcfcf" }]}
          disabled={!canIssue || issuing}
          onPress={issueCertificate}
        >
          {issuing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.issueBtnText}>
              {certificateData.certificate_issued ? "Certificate Issued" : "Issue Certificate"}
            </Text>
          )}
        </TouchableOpacity>

        {!canIssue && (
          <Text style={styles.notice}>{issueReason}</Text>
        )}

        <View style={{ height: 18 }} />
      </ScrollView>
    </View>
  );
};

export default CertificatePreview;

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

  issueBtn: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  issueBtnText: { color: "#fff", fontSize: 15, fontWeight: "900" },

  notice: { marginTop: 10, color: "#C0392B", fontSize: 12, textAlign: "center", fontWeight: "700" },
});
