import React, { useState, useRef, useEffect } from "react";
import {
  ScrollView, Alert, View, Text,
  ActivityIndicator, TextInput, FlatList, TouchableOpacity, StyleSheet
} from "react-native";
import MapView, { Polyline, Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import styled, { useTheme } from "styled-components/native";
import axios from 'axios';
import { useIsFocused } from '@react-navigation/native';
import * as Location from 'expo-location';
import {
  SafeAreaContainer, HeaderWithBack, BackButton, BackButtonText, Title,
  Button, ButtonText, MapContainer, Card, CardTitle,
} from "../components/StyledComponents";
import { mapStyleDark } from "../theme/darkTheme";

// --- STYLED COMPONENTS ---
const BottomSheetContainer = styled.View`
  position: absolute; bottom: 0; left: 0; right: 0;
  background-color: ${(props) => props.theme.card};
  border-top-left-radius: 24px; border-top-right-radius: 24px;
  padding: 16px; padding-bottom: 32px; elevation: 10;
`;
const RouteOptionCard = styled.TouchableOpacity`
  background-color: ${(props) => props.theme.background}; border-radius: 12px;
  padding: 12px; margin-right: 8px; width: 150px; border-width: 2px;
  border-color: ${(props) => (props.isSelected ? props.theme.primary : "transparent")};
`;
const RouteTitle = styled.Text`
  color: ${(props) => props.theme.textPrimary}; font-size: 16px; font-weight: bold;
`;
const RouteInfoText = styled.Text`
  color: ${(props) => props.theme.textSecondary}; font-size: 12px;
`;
const SafetyBar = styled.View`
  height: 6px; width: 100%; background-color: #333;
  border-radius: 3px; margin-top: 8px; overflow: hidden;
`;
const SafetyBarProgress = styled.View`
  height: 6px; width: ${(props) => props.score}%;
  background-color: ${(props) => props.color}; border-radius: 3px;
`;

const PYTHON_API_URL = 'http://192.168.29.143:5001';

// --- THEMED AUTOCOMPLETE COMPONENT ---
const PlaceAutocomplete = ({ placeholder, onSelect, value }) => {
  const theme = useTheme();
  const [query, setQuery] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (query.length < 3) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      axios.get(`https://nominatim.openstreetmap.org/search`, {
          params: { q: query, format: 'json', addressdetails: 1, limit: 5 },
          headers: { 'User-Agent': 'Sentinel/1.0' }
      }).then(response => {
          const formattedResults = response.data.map(item => ({ id: item.place_id, display_name: item.display_name, lat: item.lat, lon: item.lon }));
          setSuggestions(formattedResults);
      }).catch(e => console.error("OSM autocomplete error", e));
    }, 1000);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (item) => {
    const place = { description: item.display_name, latitude: parseFloat(item.lat), longitude: parseFloat(item.lon) };
    onSelect(place);
    setQuery(item.display_name);
    setSuggestions([]);
  };

  // Styles are now created inside the component to access the theme
  const styles = StyleSheet.create({
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, backgroundColor: theme.background },
    input: { height: 48, flex: 1, paddingHorizontal: 10, fontSize: 16, color: theme.textPrimary },
    list: { maxHeight: 200, borderRadius: 12, marginTop: 4, borderWidth: 1, backgroundColor: theme.card, borderColor: theme.background },
    item: { padding: 12, borderBottomWidth: 1, borderBottomColor: theme.background },
  });

  return (
    <View style={{ marginBottom: 8, zIndex: placeholder === "From" ? 2 : 1 }}>
      <View style={styles.inputContainer}>
        <Ionicons name={placeholder === "From" ? "location-sharp" : "flag"} size={20} color={theme.primary} style={{ marginLeft: 12 }}/>
        <TextInput
          placeholder={placeholder} value={query} onChangeText={setQuery}
          style={styles.input} placeholderTextColor={theme.textSecondary}
        />
      </View>
      {suggestions.length > 0 && (
        <FlatList
          data={suggestions} keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => handleSelect(item)}>
              <Text style={{ color: theme.textPrimary }}>{item.display_name}</Text>
            </TouchableOpacity>
          )}
          style={styles.list}
        />
      )}
    </View>
  );
};


// --- SUB-COMPONENT FOR SEARCH VIEW ---
const SearchRoutesView = ({ from, setFrom, to, setTo, onFindRoutes, isLoading }) => {
  return (
    <View style={{ padding: 16 }}>
      <Card>
        <CardTitle>Plan Your Journey</CardTitle>
        <PlaceAutocomplete placeholder="From" onSelect={setFrom} value={from?.description || ""} />
        <PlaceAutocomplete placeholder="Where to?" onSelect={setTo} value={to?.description || ""} />
        <Button selected={true} onPress={onFindRoutes} disabled={isLoading} style={{ marginTop: 16 }}>
          {isLoading ? <ActivityIndicator color="#fff" /> : <ButtonText selected={true}>Find Safe Routes</ButtonText>}
        </Button>
      </Card>
    </View>
  );
};

// --- DISPLAY ROUTES VIEW ---
const DisplayRoutesView = ({ routes, selectedRoute, setSelectedRoute, handleStartNavigation }) => { /* ... Unchanged ... */ };


// --- MAIN SCREEN ---
export default function SafeRouteScreen({ navigation }) {
  const [fromLocation, setFromLocation] = useState(null);
  const [toLocation, setToLocation] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState("balanced");
  const [routesFound, setRoutesFound] = useState(false);
  const [routesData, setRoutesData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    const getCurrentLocation = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission Denied", "Defaulting to a sample location.");
        setFromLocation({ description: "India Gate, New Delhi", latitude: 28.6129, longitude: 77.2295 });
        return;
      }
      try {
        let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        let address = await Location.reverseGeocodeAsync(location.coords);
        if (address && address.length > 0) {
          setFromLocation({
            description: `${address[0].street || ''}, ${address[0].city || ''}`,
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        }
      } catch (error) {
        setFromLocation({ description: "Could not find location", latitude: 0, longitude: 0 });
      }
    };

    if (isFocused && !fromLocation) { getCurrentLocation(); }
  }, [isFocused]);

  const handleFindRoutes = async () => {
    if (!toLocation || !fromLocation) {
      Alert.alert("Missing Information", "Please select a valid start and destination.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await axios.post(`${PYTHON_API_URL}/api/find-routes`, {
        // --- CORRECTED: Sending only the description string ---
        from_location: fromLocation.description,
        to_location: toLocation.description,
      });
      setRoutesData(response.data);
      setRoutesFound(true);
    } catch (error) {
      Alert.alert("Error", "Could not calculate routes. Please check the locations and that the AI server is running.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartNavigation = () => Alert.alert("Start Navigation", `Starting ${selectedRoute} route.`);

  return (
    <SafeAreaContainer>
      <HeaderWithBack>
        <BackButton onPress={() => routesFound ? setRoutesFound(false) : navigation.goBack()}><BackButtonText>←</BackButtonText></BackButton>
        <Title>Safe Route Planner</Title><View style={{ width: 40 }} />
      </HeaderWithBack>
      {routesFound && routesData ? (
        <DisplayRoutesView
          routes={routesData} selectedRoute={selectedRoute}
          setSelectedRoute={setSelectedRoute} handleStartNavigation={handleStartNavigation}
        />
      ) : (
        <SearchRoutesView
          from={fromLocation} setFrom={setFromLocation}
          to={toLocation} setTo={setToLocation}
          onFindRoutes={handleFindRoutes} isLoading={isLoading}
        />
      )}
    </SafeAreaContainer>
  );
}