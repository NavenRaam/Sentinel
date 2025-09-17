import React, { useState, useEffect } from "react";
import { ScrollView, Alert, ActivityIndicator, View, Text, Switch, Modal, TouchableOpacity, StyleSheet, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styled, { useTheme } from "styled-components/native";
import { useAuth } from "../context/AuthContext";
import {
  SafeAreaContainer, HeaderWithBack, BackButton, BackButtonText, Title,
  Card, CardTitle, Button, ButtonText, Divider,
} from "../components/StyledComponents";
import {
  ProfileHeader, ProfileAvatar, ProfileName, ProfileEmail, StatsRow,
  StatItem, StatNumber, StatLabel, SettingItem, SettingLeft,
  SettingIcon, SettingText, ToggleRow, ToggleLabel,
} from "./ProfileScreenStyles";

const StyledInput = styled.TextInput`
  width: 100%;
  height: 50px;
  background-color: #f0f0f0;
  border-radius: 10px;
  padding: 15px;
  font-size: 16px;
  margin-bottom: 15px;
  color: #000;
`;

const API_URL = 'http://192.168.29.143:5000'; // Make sure this IP is correct

// --- MODAL COMPONENT FOR ADDING EMERGENCY CONTACTS ---
const AddContactModal = ({ isVisible, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [relationship, setRelationship] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSave = async () => {
        if (!name || !phoneNumber) {
            return Alert.alert("Error", "Name and phone number are required.");
        }
        setIsLoading(true);
        await onSave({ name, phoneNumber, relationship });
        setIsLoading(false);
        setName(''); setPhoneNumber(''); setRelationship('');
    };

    return (
        <Modal visible={isVisible} animationType="slide" transparent={true} onRequestClose={onClose}>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Add Emergency Contact</Text>
                    <StyledInput value={name} onChangeText={setName} placeholder="Contact's Full Name" />
                    <StyledInput value={phoneNumber} onChangeText={setPhoneNumber} placeholder="Contact's Phone Number" keyboardType="phone-pad" />
                    <StyledInput value={relationship} onChangeText={setRelationship} placeholder="Relationship (e.g., Mother, Friend)" />
                    <Button onPress={handleSave} disabled={isLoading} style={{ marginTop: 20 }}>
                        {isLoading ? <ActivityIndicator color="#fff" /> : <ButtonText>Save Contact</ButtonText>}
                    </Button>
                    <TouchableOpacity onPress={onClose} style={{ marginTop: 15, alignItems: 'center' }}>
                        <Text style={{ color: '#3498db', fontSize: 16 }}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

// --- MODAL COMPONENT FOR EDITING PROFILE ---
const EditProfileModal = ({ isVisible, onClose, user, onSaveDetails, onUpdatePhone }) => {
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber);
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const phoneChanged = user.phoneNumber !== phoneNumber;
    
    const handleSendOtp = async () => {
        setIsLoading(true);
        try {
            const token = await AsyncStorage.getItem('userToken');
            const response = await axios.post(`${API_URL}/api/profile/send-otp`, { phoneNumber }, { headers: { 'x-auth-token': token } });
            setOtpSent(true);
        } catch (error) { Alert.alert("Error", "Could not send OTP.");
        } finally { setIsLoading(false); }
    };

    const handleUpdatePhone = async () => {
        setIsLoading(true);
        await onUpdatePhone({ phoneNumber, otp });
        setIsLoading(false);
        setOtpSent(false);
    };

    return (
        <Modal visible={isVisible} animationType="slide" transparent={true} onRequestClose={onClose}>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Edit Profile</Text>
                    <StyledInput value={name} onChangeText={setName} placeholder="Full Name" />
                    <StyledInput value={email} onChangeText={setEmail} placeholder="Email Address" keyboardType="email-address" />
                    <Button onPress={() => onSaveDetails({ name, email })}><ButtonText>Save Name & Email</ButtonText></Button>

                    <Divider style={{ marginVertical: 20 }} />

                    <StyledInput value={phoneNumber} onChangeText={text => { setPhoneNumber(text); setOtpSent(false); setOtp(''); }} placeholder="Phone Number" keyboardType="phone-pad" />
                    {phoneChanged && !otpSent && (
                        <Button onPress={handleSendOtp} disabled={isLoading}><ButtonText>Send OTP to Verify New Number</ButtonText></Button>
                    )}
                    {otpSent && (
                        <>
                          <StyledInput value={otp} onChangeText={setOtp} placeholder="Enter OTP" keyboardType="number-pad" />
                          <Button onPress={handleUpdatePhone} disabled={isLoading}><ButtonText>Verify & Update Phone</ButtonText></Button>
                        </>
                    )}
                    
                    <TouchableOpacity onPress={onClose} style={{ marginTop: 15, alignItems: 'center' }}>
                        <Text style={{ color: '#3498db', fontSize: 16 }}>Done</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

// --- COMPONENT FOR DISPLAYING THE FULL PROFILE ---
const ProfileView = ({ profile, onLogout, onSettingUpdate, onEditProfile, onAddContact }) => {
  const { settings, stats } = profile;
  const theme = useTheme();

  return (
    <>
      <ProfileHeader>
        <ProfileAvatar><Ionicons name="person" size={40} color="#FFFFFF" /></ProfileAvatar>
        <ProfileName>{profile.name}</ProfileName>
        <ProfileEmail>{profile.email}</ProfileEmail>
        <StatsRow>
          <StatItem><StatNumber>{stats.safeTrips}</StatNumber><StatLabel>Safe Trips</StatLabel></StatItem>
          <StatItem><StatNumber>{stats.reportsMade}</StatNumber><StatLabel>Reports Made</StatLabel></StatItem>
          <StatItem><StatNumber>{stats.safetyRating.toFixed(1)}</StatNumber><StatLabel>Safety Rating</StatLabel></StatItem>
        </StatsRow>
      </ProfileHeader>

      <Card>
        <CardTitle>Account Settings</CardTitle>
        <SettingItem onPress={onEditProfile}>
          <SettingLeft>
            <SettingIcon color={theme.primary}><Ionicons name="person-circle" size={20} color="#FFFFFF" /></SettingIcon>
            <SettingText>Edit Profile</SettingText>
          </SettingLeft>
          <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
        </SettingItem>
      </Card>

      <Card>
        <CardTitle>Emergency Contacts</CardTitle>
        {profile.emergencyContacts && profile.emergencyContacts.length > 0 ? (
          profile.emergencyContacts.map((contact, index) => (
            <React.Fragment key={index}>
              <SettingItem>
                  <SettingLeft>
                      <SettingIcon color={theme.error}><Ionicons name="call" size={20} color="#FFFFFF" /></SettingIcon>
                      <View>
                          <SettingText>{contact.name}</SettingText>
                          <Text style={{ color: theme.textSecondary }}>{contact.relationship || 'Contact'}</Text>
                      </View>
                  </SettingLeft>
                  <Text style={{ color: theme.textSecondary }}>{contact.phoneNumber}</Text>
              </SettingItem>
              {index < profile.emergencyContacts.length - 1 && <Divider />}
            </React.Fragment>
          ))
        ) : (
          <Text style={{ color: theme.textSecondary, paddingVertical: 16, textAlign: 'center' }}>No emergency contacts added yet.</Text>
        )}
        <Button style={{ marginTop: 10 }} onPress={onAddContact}>
            <ButtonText>+ Add New Contact</ButtonText>
        </Button>
      </Card>

      <Card>
        <CardTitle>Notification Settings</CardTitle>
        <ToggleRow><ToggleLabel>Push Notifications</ToggleLabel><Switch value={settings.notificationsEnabled} onValueChange={(value) => onSettingUpdate({ ...settings, notificationsEnabled: value })}/></ToggleRow>
        <Divider />
        <ToggleRow><ToggleLabel>Location Sharing</ToggleLabel><Switch value={settings.locationSharing} onValueChange={(value) => onSettingUpdate({ ...settings, locationSharing: value })}/></ToggleRow>
        <Divider />
        <ToggleRow><ToggleLabel>Emergency Alerts</ToggleLabel><Switch value={settings.emergencyAlerts} onValueChange={(value) => onSettingUpdate({ ...settings, emergencyAlerts: value })}/></ToggleRow>
      </Card>

      <Card>
        <Button onPress={onLogout}><ButtonText style={{ color: theme.error }}><Ionicons name="log-out" size={18} color={theme.error} /> Logout</ButtonText></Button>
      </Card>
    </>
  );
};

// --- COMPONENT FOR THE INITIAL PROFILE SETUP FORM ---
const ProfileSetupForm = ({ initialData, onSave, onSendOtp, isSaving }) => {
  const [formData, setFormData] = useState({ name: initialData.name || '', phoneNumber: initialData.phoneNumber || '', otp: '' });
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const handleSendOtp = async () => {
    if (!formData.phoneNumber) { return Alert.alert("Error", "Please enter a phone number."); }
    setIsSendingOtp(true);
    const success = await onSendOtp(formData.phoneNumber);
    setIsSendingOtp(false);
    if (success) { setOtpSent(true); }
  };
  
  return (
    <Card>
      <CardTitle>Complete Your Profile</CardTitle>
      <Text style={{ marginBottom: 20, color: '#666' }}>{otpSent ? "We've sent an OTP to your phone." : "Let's get your account set up."}</Text>
      <StyledInput placeholder="Full Name" value={formData.name} onChangeText={(text) => setFormData({ ...formData, name: text })} editable={!otpSent} />
      <StyledInput placeholder="Phone Number" value={formData.phoneNumber} onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })} keyboardType="phone-pad" editable={!otpSent}/>
      {otpSent ? (
        <>
          <StyledInput placeholder="Enter 6-Digit OTP" value={formData.otp} onChangeText={(text) => setFormData({ ...formData, otp: text })} keyboardType="number-pad" maxLength={6}/>
          <Button onPress={() => onSave(formData)} disabled={isSaving}>{isSaving ? <ActivityIndicator color="#fff" /> : <ButtonText>Verify & Complete Profile</ButtonText>}</Button>
        </>
      ) : (
        <Button onPress={handleSendOtp} disabled={isSendingOtp}>{isSendingOtp ? <ActivityIndicator color="#fff" /> : <ButtonText>Send OTP</ButtonText>}</Button>
      )}
    </Card>
  );
};

// --- MAIN PROFILE SCREEN COMPONENT (ORCHESTRATOR) ---
export default function ProfileScreen({ navigation }) {
    const { user, setUser, logout, isAuthenticated, isLoading: isAuthLoading } = useAuth();
    const [isSetupMode, setIsSetupMode] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isAddContactModalVisible, setIsAddContactModalVisible] = useState(false);

    useEffect(() => {
        if (isAuthenticated && user && !user.isProfileComplete) { setIsSetupMode(true); } 
        else { setIsSetupMode(false); }
    }, [user, isAuthenticated]);

    const handleSettingUpdate = async (newSettings) => { /* ... see previous responses ... */ };
    const handleSendOtp = async (phoneNumber) => { /* ... see previous responses ... */ };
    const handleCompleteProfile = async (formData) => { /* ... see previous responses ... */ };
    const handleUpdateProfileDetails = async (updatedData) => { /* ... see previous responses ... */ };
    const handleUpdatePhone = async (phoneData) => { /* ... see previous responses ... */ };
    const handleAddContact = async (contactData) => { /* ... see previous responses ... */ };
    const handleLogout = () => Alert.alert("Logout", "Are you sure?", [{ text: "Cancel" }, { text: "Logout", style: "destructive", onPress: logout }]);

    if (!isAuthenticated) {
        return ( <SafeAreaContainer style={{ justifyContent: 'center', alignItems: 'center' }}><Text>You are browsing as a guest.</Text><Button onPress={() => navigation.navigate('Login')}><ButtonText>Login or Sign Up</ButtonText></Button></SafeAreaContainer> );
    }

    if (isAuthLoading || !user) {
        return ( <SafeAreaContainer style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" /></SafeAreaContainer> );
    }

    return (
        <SafeAreaContainer>
            <EditProfileModal isVisible={isEditModalVisible} onClose={() => setIsEditModalVisible(false)} user={user} onSaveDetails={handleUpdateProfileDetails} onUpdatePhone={handleUpdatePhone} />
            <AddContactModal isVisible={isAddContactModalVisible} onClose={() => setIsAddContactModalVisible(false)} onSave={handleAddContact} />
            <HeaderWithBack>
                <BackButton onPress={() => navigation.goBack()} disabled={isSetupMode}><BackButtonText style={{ opacity: isSetupMode ? 0 : 1 }}>← Back</BackButtonText></BackButton>
                <Title>{isSetupMode ? "Account Setup" : "Profile"}</Title>
                <View style={{ width: 60 }} />
            </HeaderWithBack>
            <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
                {isSetupMode ? (
                    <ProfileSetupForm initialData={user} onSendOtp={handleSendOtp} onSave={handleCompleteProfile} isSaving={isSaving} />
                ) : (
                    <ProfileView profile={user} onLogout={handleLogout} onSettingUpdate={handleSettingUpdate} onEditProfile={() => setIsEditModalVisible(true)} onAddContact={() => setIsAddContactModalVisible(true)} />
                )}
            </ScrollView>
        </SafeAreaContainer>
    );
}

const styles = StyleSheet.create({
    modalContainer: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalContent: { backgroundColor: 'white', padding: 22, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
    modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#333' },
});