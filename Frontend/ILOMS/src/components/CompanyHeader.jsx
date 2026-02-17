import React from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";

const CompanyHeader = ({ navigation, logo, title, showBack = true, onMenuPress }) => {
  return (
    <View style={styles.header}>
      {showBack ? (
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.leftBtn}>
          <Icon name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={onMenuPress} style={styles.leftBtn}>
          <Icon name="menu" size={26} color="#333" />
        </TouchableOpacity>
      )}

      <Text style={styles.title}>{title}</Text>

      {logo ? (
        <Image source={{ uri: logo }} style={styles.logo} />
      ) : (
        <View style={{ width: 40 }} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    paddingVertical: 10,
    marginVertical: 6,
    borderRadius: 10,
    elevation: 3,
    position: "relative",
  },
  leftBtn: {
    position: "absolute",
    left: 12,
    padding: 6,
  },
  title: { fontSize: 20, fontWeight: "bold", color: "#333" },
  logo: { width: 40, height: 40, borderRadius: 20, position: "absolute", right: 12 },
});

export default CompanyHeader;
