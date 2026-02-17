import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Auth Screens
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import CompanySignupScreen from '../screens/CompanyScreens/CompanySignupScreen';
import OtpVerificationScreen from '../screens/OtpVerificationScreen';

// Role Screens
import AdminHomeScreen from '../screens/AdminScreens/AdminHomeScreen';

import StudentHomeScreen from '../screens/StudentScreens/StudentHomeScreen';
import StudentChangePasswordScreen from '../screens/StudentScreens/StudentChangePasswordScreen'
import StudentPortfolioUpdateScreen from '../screens/StudentScreens/StudentPortfolioUpdateScreen';
import CompaniesShowStdSide from '../screens/StudentScreens/CompaniesShowStdSide'
import StudentCompanyNotifications from '../screens/StudentScreens/StudentCompanyNotifications'
import CurrentOpenings from '../screens/StudentScreens/CurrentOpenings'
import FeedbackFormScreen from '../screens/StudentScreens/FeedbackFormScreen'
import StudentCertificateScreen from '../screens/StudentScreens/StudentCertificateScreen'

import CompanyHomeScreen from '../screens/CompanyScreens/CompanyHomeScreen';
import AssistantDirectorHomeScreen from '../screens/AssistantDirectorScreens/AssistantDirectorHomeScreen';
import EligibleStudentsScreen from '../screens/AssistantDirectorScreens/EligibleStudentsScreen'
import PendingInternshipsScreen from '../screens/AssistantDirectorScreens/PendingInternshipsScreen'
import ApprovedInternshipsScreen from '../screens/AssistantDirectorScreens/ApprovedInternshipsScreen'
import CompaniesOnADSide from '../screens/AssistantDirectorScreens/CompaniesOnADSide'
import InterneeScreen from '../screens/AssistantDirectorScreens/InterneeScreen'
import CompanyInternshipsScreen from '../screens/AssistantDirectorScreens/CompanyInternshipsScreen'

import PostInternship from '../screens/CompanyScreens/PostInternshipScreen';
import CompanyMouScreen from '..//screens/CompanyScreens/CompanyMouScreen'
import CompanyChangePasswordScreen from '..//screens/CompanyScreens/CompanyChangePasswordScreen'
import UpdateCompanyProfile from '../screens/CompanyScreens/UpdateCompanyProfile'
import StudentPortfolioScreen from '../screens/CompanyScreens/StudentPortfolioScreen'
import BulkInterviewScreen from '../screens//CompanyScreens/BulkInterviewScreen'
import ScheduledStudentsScreen from '../screens/CompanyScreens/ScheduledStudentsScreen'
import FeedbackFormScheduled from '../screens/CompanyScreens/FeedbackFormScheduled'
import HiredStudents from '../screens/CompanyScreens/HiredStudents'
import InterneesFeedback from '../screens/CompanyScreens/InterneesFeedback'
import AttendanceScreen from '../screens/CompanyScreens/AttendanceScreen'
import IndividualAttendance from '../screens/CompanyScreens/IndividualAttendance'
import FeedbackScreen from '../screens/CompanyScreens/FeedbackScreenT3'

import PendingCompaniesApprovalScreen from '../screens/AssistantDirectorScreens/PendingCompaniesApprovalScreen'

import PostJobFairScreen from '../screens/AssistantDirectorScreens/PostJobFairScreen'
import JobFairsScreen from '../screens/AssistantDirectorScreens/JobFairsScreen'
import InviteCompaniesScreen from '../screens/AssistantDirectorScreens/InviteCompaniesScreen'
import AssistantDirectorProfileScreen from '../screens/AssistantDirectorScreens/AssistantDirectorProfileScreen'
import InternFeedbackScreen from '../screens/AssistantDirectorScreens/InternFeedbackScreen'
import StudentFeedbackDetailScreen from '../screens/AssistantDirectorScreens/StudentFeedbackDetailScreen'

import InternshipApplicantsScreen from '../screens/AssistantDirectorScreens/InternshipApplicantsScreen'


import Task3 from '../screens/CompanyScreens/Task3'
import Task2FormMou from '../screens/AssistantDirectorScreens/Task2FormMou'

import CompanySendMouRequest from '../screens/CompanyScreens/CompanySendMouRequest'

import CompanyApplicantsScreen from '../screens/CompanyScreens/CompanyApplicantsScreen';
import CertificatePreview from '../screens/CompanyScreens/CertificatePreview'

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{ headerShown: false }}
      >
        {/* Auth Flow */}
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="CompanySignup" component={CompanySignupScreen} />
        <Stack.Screen name="OtpVerificationScreen" component={OtpVerificationScreen} />

        {/* Role-Based Home Screens */}
        <Stack.Screen name="StudentHomeScreen" component={StudentHomeScreen} />
        <Stack.Screen name="StudentChangePasswordScreen" component={StudentChangePasswordScreen} />
        <Stack.Screen name="StudentPortfolioUpdateScreen" component={StudentPortfolioUpdateScreen} />
        <Stack.Screen name="CompaniesShowStdSide" component={CompaniesShowStdSide} />
        <Stack.Screen name="StudentCompanyNotifications" component={StudentCompanyNotifications} />
        <Stack.Screen name="CurrentOpenings" component={CurrentOpenings} />
        <Stack.Screen name="FeedbackFormScreen" component={FeedbackFormScreen} />
        <Stack.Screen name="StudentCertificateScreen" component={StudentCertificateScreen} />


        <Stack.Screen name="CompanyHomeScreen" component={CompanyHomeScreen} />
        <Stack.Screen name="CompanyMouScreen" component={CompanyMouScreen} />
        <Stack.Screen name="CompanySendMouRequest" component={CompanySendMouRequest} />
        <Stack.Screen name="PostInternship" component={PostInternship} />
        <Stack.Screen name="CompanyChangePasswordScreen" component={CompanyChangePasswordScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="BulkInterviewScreen" component={BulkInterviewScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="ScheduledStudentsScreen" component={ScheduledStudentsScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="UpdateCompanyProfile" component={UpdateCompanyProfile} />
        <Stack.Screen name="CompanyApplicantsScreen" component={CompanyApplicantsScreen} />
        <Stack.Screen name="StudentPortfolioScreen" component={StudentPortfolioScreen} />
        <Stack.Screen name="FeedbackFormScheduled" component={FeedbackFormScheduled} />
         <Stack.Screen name="HiredStudents" component={HiredStudents} />
          <Stack.Screen name="InterneesFeedback" component={InterneesFeedback} />
          <Stack.Screen name="AttendanceScreen" component={AttendanceScreen} />
         <Stack.Screen name="IndividualAttendance" component={IndividualAttendance} />
         <Stack.Screen name="CertificatePreview" component={CertificatePreview} />
         <Stack.Screen name="FeedbackScreen" component={FeedbackScreen} />

           <Stack.Screen name="Task3" component={Task3} />
             <Stack.Screen name="Task2FormMou" component={Task2FormMou} />

        <Stack.Screen name="AssistantDirectorHomeScreen" component={AssistantDirectorHomeScreen} />
        <Stack.Screen name="EligibleStudentsScreen" component={EligibleStudentsScreen} />
        <Stack.Screen name="PendingInternshipsScreen" component={PendingInternshipsScreen} />
        <Stack.Screen name="ApprovedInternshipsScreen" component={ApprovedInternshipsScreen} />
            <Stack.Screen name="CompaniesOnADSide" component={CompaniesOnADSide} />
                <Stack.Screen name="InterneeScreen" component={InterneeScreen} />
       <Stack.Screen name="AssistantDirectorProfileScreen" component={AssistantDirectorProfileScreen} />
       <Stack.Screen name="StudentFeedbackDetailScreen" component={StudentFeedbackDetailScreen} />
        <Stack.Screen name="CompanyInternshipsScreen" component={CompanyInternshipsScreen} />
        <Stack.Screen name="InternshipApplicantsScreen" component={InternshipApplicantsScreen} />
         <Stack.Screen name="PendingCompaniesApprovalScreen" component={PendingCompaniesApprovalScreen} />

        
          <Stack.Screen name="PostJobFairScreen" component={PostJobFairScreen} />
<Stack.Screen name="JobFairsScreen" component={JobFairsScreen} />
<Stack.Screen name="InviteCompaniesScreen" component={InviteCompaniesScreen} />
<Stack.Screen name="InternFeedbackScreen" component={InternFeedbackScreen} />

        <Stack.Screen name="AdminHomeScreen" component={AdminHomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
