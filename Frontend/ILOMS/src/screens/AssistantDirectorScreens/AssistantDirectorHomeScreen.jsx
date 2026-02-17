import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Animated,
  Easing,
  Dimensions,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import internshipImage from '../../assets/images/internship.png';

const { width: WINDOW_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = WINDOW_WIDTH * 0.75;

const AssistantDirectorHomeScreen = () => {
  const navigation = useNavigation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  const tabs = [
    { icon: 'home', label: 'Home', screen: 'AssistantDirectorHomeScreen' },
    { icon: 'school', label: 'Students', screen: 'EligibleStudentsScreen' },
    { icon: 'business', label: 'Companies', screen: 'CompaniesOnADSide' },
  ];

  const openDrawer = () => {
    setIsDrawerOpen(true);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(translateX, {
      toValue: -DRAWER_WIDTH,
      duration: 200,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => setIsDrawerOpen(false));
  };

  const confirmLogout = () => {
    // Logout confirmation
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          closeDrawer();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  };

  const handleTabPress = (index, screen) => {
    setActiveIndex(index);
    if (screen) navigation.navigate(screen);
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      {isDrawerOpen && (
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeDrawer} />
      )}

      {/* Drawer */}
      <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
        <View style={styles.drawerHeader}>
          <Text style={styles.drawerTitle}>Menu</Text>
        </View>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            closeDrawer();
            navigation.navigate('AssistantDirectorProfileScreen');
          }}
        >
          <Icon name="person" size={22} color="#333" />
          <Text style={styles.drawerItemText}>Update Profile</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            closeDrawer();
            navigation.navigate('AssistantDirectorChangePasswordScreen');
          }}
        >
          <Icon name="lock" size={22} color="#333" />
          <Text style={styles.drawerItemText}>Change Password</Text>
        </TouchableOpacity> */}
                <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            closeDrawer();
            navigation.navigate('PendingCompaniesApprovalScreen');
          }}
        >
          <Icon name="verified" size={22} color="#333" />
          <Text style={styles.drawerItemText}>Approve Companies</Text>
        </TouchableOpacity>


        <View style={styles.drawerDivider} />

        <TouchableOpacity style={styles.drawerItem} onPress={confirmLogout}>
          <Icon name="logout" size={22} color="#d9534f" />
          <Text style={[styles.drawerItemText, { color: '#d9534f' }]}>Logout</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={openDrawer}>
          <Icon name="menu" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Assistant Director Home</Text>
        <View style={styles.profilePlaceholder}>
          <Text style={styles.profileInitial}>AD</Text>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        <View style={styles.cardContainer}>
          <Text style={styles.sectionTitle}>Internship Management</Text>
          <View style={styles.divider} />
          <Image source={internshipImage} style={styles.image} resizeMode="contain" />

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#FFB84D' }]}
              onPress={() => navigation.navigate('PendingInternshipsScreen')}
            >
              <Icon name="pending-actions" size={22} color="#fff" />
              <Text style={styles.btnText}>Pending Approvals</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#4AE9C8' }]}
              onPress={() => navigation.navigate('ApprovedInternshipsScreen')}
            >
              <Icon name="check-circle" size={22} color="#fff" />
              <Text style={styles.btnText}>Approved Internships</Text>
            </TouchableOpacity>

                        <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#4AE9C8' }]}
              onPress={() => navigation.navigate('Task2FormMou')}
            >
              <Icon name="check-circle" size={22} color="#fff" />
              <Text style={styles.btnText}>MOU</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>

      {/* Bottom Navbar */}
      <View style={styles.navbar}>
        {tabs.map((tab, index) => {
          const isActive = index === activeIndex;
          return (
            <TouchableOpacity
              key={index}
              style={styles.navItem}
              onPress={() => handleTabPress(index, tab.screen)}
            >
              <Icon name={tab.icon} size={26} color={isActive ? '#007bff' : '#555'} />
              <Text style={[styles.navText, { color: isActive ? '#007bff' : '#333' }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

export default AssistantDirectorHomeScreen;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#fff' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#00000055', zIndex: 5 },
  drawer: { position: 'absolute', top: 0, bottom: 0, left: 0, width: DRAWER_WIDTH, backgroundColor: '#fff', zIndex: 6, paddingTop: 40, elevation: 10 },
  drawerHeader: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  drawerTitle: { fontSize: 20, fontWeight: '700' },
  drawerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, gap: 12 },
  drawerItemText: { fontSize: 16, color: '#333' },
  drawerDivider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 6 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#ddd', backgroundColor: '#f9f9f9' },
  title: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center' },
  profilePlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4AE9C8', justifyContent: 'center', alignItems: 'center' },
  profileInitial: { color: '#fff', fontWeight: 'bold' },
  mainContent: { flex: 1, alignItems: 'center', padding: 20 },
  cardContainer: { width: '100%', backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 3, borderWidth: 1, borderColor: '#eee', marginTop: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: '#007bff', marginBottom: 6 },
  divider: { height: 1, backgroundColor: '#ddd', marginVertical: 8 },
  image: { width: '90%', height: 180, marginBottom: 15 },
  buttonContainer: { width: '100%', marginTop: 6 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 10, marginVertical: 8 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 15, marginLeft: 8 },
  navbar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', height: 65, backgroundColor: '#f1f1f1', borderTopWidth: 1, borderTopColor: '#ddd', position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: 6 },
  navItem: { alignItems: 'center' },
  navText: { fontSize: 12, marginTop: 3 },
});
