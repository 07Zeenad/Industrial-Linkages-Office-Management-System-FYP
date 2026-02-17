import { View, Text, StyleSheet, Animated, Image } from 'react-native';
import React, { useEffect, useRef } from 'react';
import {widthPercentageToDP as wp,heightPercentageToDP as hp} from 'react-native-responsive-screen';

const WelcomeScreen = ({ navigation }) => {
  const fadeAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnimation, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      navigation.navigate('Login');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={{ alignItems: 'center', opacity: fadeAnimation }}>
        <Image 
          source={require('../assets/images/logogradcap.png')} 
          style={styles.logo} 
        />
        <Text style={styles.title}>ILOMS</Text>
        <Text style={styles.subtitle}>Begin your career journey!</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: wp('8%'),
    paddingVertical: hp('5%'),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4AE9C8',
  },
  logo: {
    width: wp('30%'),
    height: wp('30%'),
    marginBottom: hp('2%'),
    resizeMode: 'contain',
  },
  title: {
    fontSize: hp('4.5%'),
    fontWeight: '900',
    color: 'white',
    letterSpacing: 2,
    marginBottom: hp('1%'),
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: hp('2.5%'),
    color: 'white',
    fontWeight: '600',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 2,
  },
});

export default WelcomeScreen;