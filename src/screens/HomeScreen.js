import React, { useState, useEffect, useRef } from "react";
import { View, Text, Alert, ActivityIndicator, Vibration } from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import * as Location from 'expo-location';
import { useTheme } from "styled-components/native";
import {
  SafeAreaContainer, MapContainer, SOSButton, SOSButtonText, QuickAccessRow,
  QuickIconButton, QuickIconCircle, QuickIconLabel, SafetyStatsRow, StatItem,
  StatIcon, StatText, CheckInTimer, CheckInText,
} from "../components/StyledComponents";
import { mapStyleDark } from "../theme/darkTheme";
import styled from "styled-components/native";

// --- Header components specific to this screen ---
const AppHeader = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: ${(props) => props.theme.background};
`;
const ProfileButton = styled.TouchableOpacity`
  width: 44px; height: 44px; border-radius: 22px;
  background-color: ${(props) => props.theme.card};
  align-items: center; justify-content: center;
`;
const LogoContainer = styled.View`
  flex-direction: row; align-items: baseline;
`;
const LogoTextHighlight = styled.Text`
  font-size: 26px; font-weight: bold; color: ${(props) => props.theme.primary};
`;
const LogoText = styled.Text`
  font-size: 24px; font-weight: bold; color: ${(props) => props.theme.textPrimary};
`;

const mockSafetyData = {
    safetyFeatures: { cctvCoverage: 85, lighting: 70, policePresence: 60, crowdDensity: "moderate" },
};

export default function HomeScreen({ navigation }) {
  const { isAuthenticated } = useAuth();
  const theme = useTheme(); // Hook to get theme colors
  
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [isSOSPressed, setIsSOSPressed] = useState(false);
  const [checkInTimer, setCheckInTimer] = useState(900);
  
  const mapRef = useRef(null);

  useEffect(() => {
    const getLocation = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Permission to access location was denied');
        setCurrentLocation({ latitude: 13.0827, longitude: 80.2707 }); // Default location
        return;
      }
      let location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({ latitude: location.coords.latitude, longitude: location.coords.longitude });
    };
    getLocation();
  }, []);

  useEffect(() => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion({ ...currentLocation, latitudeDelta: 0.005, longitudeDelta: 0.005 }, 1000);
    }
  }, [currentLocation]);

  useEffect(() => {
    const timer = setInterval(() => setCheckInTimer(prev => (prev <= 0 ? 900 : prev - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleProtectedAction = (action) => {
    if (isAuthenticated) { action(); }
    else { Alert.alert("Login Required", "Please log in to use this feature.", [{ text: "Cancel" }, { text: "Login", onPress: () => navigation.navigate('Login') }]); }
  };

  const handleProfilePress = () => isAuthenticated ? navigation.navigate('Profile') : navigation.navigate('Login');
  const handleSOSPress = () => { Vibration.vibrate([0, 500]); setIsSOSPressed(true); Alert.alert("EMERGENCY", "Send SOS?", [{ text: "Cancel", onPress: () => setIsSOSPressed(false) }, { text: "SEND", style: "destructive", onPress: () => { Alert.alert("SOS Sent"); setIsSOSPressed(false); }}]); };
  const handleQuickReport = () => Alert.alert("Quick Report", "What would you like to report?", [{ text: "Harassment" }, { text: "Cancel" }]);
  const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;

  if (!currentLocation) {
    return (
      <SafeAreaContainer style={{ justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={{ marginTop: 10, color: theme.textSecondary }}>{locationError || "Finding your location..."}</Text>
      </SafeAreaContainer>
    );
  }

  return (
    <SafeAreaContainer>
      <AppHeader>
        <LogoContainer><LogoTextHighlight>S</LogoTextHighlight><LogoText>entinel</LogoText></LogoContainer>
        <ProfileButton onPress={handleProfilePress}><Ionicons name="person-circle-outline" size={28} color={isAuthenticated ? theme.primary : theme.textSecondary} /></ProfileButton>
      </AppHeader>

      <MapContainer>
        <MapView ref={mapRef} style={{ flex: 1 }} provider="google" customMapStyle={mapStyleDark} initialRegion={{ ...currentLocation, latitudeDelta: 0.005, longitudeDelta: 0.005 }} showsUserLocation={true} showsMyLocationButton={false}>
          <Circle center={currentLocation} radius={300} fillColor="rgba(0, 166, 251, 0.2)" strokeColor={theme.primary} strokeWidth={2}/>
        </MapView>
      </MapContainer>


      <SafetyStatsRow>
        <StatItem><StatIcon><Ionicons name="videocam" size={16} color={theme.success} /></StatIcon><StatText>CCTV: {mockSafetyData.safetyFeatures.cctvCoverage}%</StatText></StatItem>
        <StatItem><StatIcon><Ionicons name="bulb" size={16} color={theme.warning} /></StatIcon><StatText>Lighting: {mockSafetyData.safetyFeatures.lighting}%</StatText></StatItem>
        <StatItem><StatIcon><Ionicons name="shield-checkmark" size={16} color={theme.primary} /></StatIcon><StatText>Police: {mockSafetyData.safetyFeatures.policePresence}%</StatText></StatItem>
        <StatItem><StatIcon><Ionicons name="people" size={16} color={theme.accent} /></StatIcon><StatText>Crowd: {mockSafetyData.safetyFeatures.crowdDensity}</StatText></StatItem>
      </SafetyStatsRow>
    </SafeAreaContainer>
  );
}