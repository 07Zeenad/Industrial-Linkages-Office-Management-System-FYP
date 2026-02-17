import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useRoute } from "@react-navigation/native";

const CompanyNavbar = ({ navigation }) => {
  const route = useRoute();
  const icons = ["home", "work", "school"];
  const labels = ["Home", "Internships", "Internees"];
  const routes = ["CompanyHomeScreen", "PostInternship", "HiredStudents"];

  return (
    <View style={styles.navbar}>
      {icons.map((icon, i) => {
        const isActive = route.name === routes[i];
        return (
          <TouchableOpacity
            key={i}
            style={styles.navItem}
            onPress={() => navigation.navigate(routes[i])}
          >
            <Icon name={icon} size={26} color={isActive ? "#007bff" : "#555"} />
            <Text
              style={[
                styles.navText,
                isActive && { color: "#007bff", fontWeight: "bold" },
              ]}
            >
              {labels[i]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default CompanyNavbar;

const styles = StyleSheet.create({
  navbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: 65,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eaeaea",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: -2 },
    shadowRadius: 3,
    elevation: 4,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 6,
  },
  navItem: { alignItems: "center" },
  navText: { fontSize: 12, marginTop: 3, color: "#333" },
});
