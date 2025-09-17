import React, { useState, useMemo } from "react";
import { ScrollView, Alert, FlatList, View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styled, { useTheme } from "styled-components/native";
import {
  SafeAreaContainer, HeaderWithBack, BackButton, BackButtonText, Title,
  Card, CardTitle, CardText, Button, ButtonText, Badge, BadgeText,
} from "../components/StyledComponents";

// --- STYLED COMPONENTS FOR THE BUDDY CARDS ---
const BuddyCard = styled.View`
  background-color: ${(props) => props.theme.card};
  border-radius: 16px;
  padding: 16px;
  margin: 0 16px 12px 16px;
  flex-direction: row;
  align-items: center;
  border-left-width: 4px;
  border-left-color: ${(props) => props.online ? props.theme.success : props.theme.textSecondary};
`;
const BuddyAvatar = styled.View`
  background-color: ${(props) => props.online ? props.theme.accent : props.theme.textSecondary};
  width: 60px; height: 60px; border-radius: 30px;
  align-items: center; justify-content: center; margin-right: 16px;
`;
const BuddyInfo = styled.View` flex: 1; `;
const BuddyName = styled.Text`
  font-size: 16px; font-weight: bold; color: ${(props) => props.theme.textPrimary}; margin-bottom: 4px;
`;
const BuddyStatus = styled.Text`
  font-size: 14px; color: ${(props) => props.theme.textSecondary}; margin-bottom: 8px;
`;
const SafetyScoreCircle = styled.View`
  width: 40px; height: 40px; border-radius: 20px;
  background-color: ${(props) => props.color};
  align-items: center; justify-content: center; margin-left: 8px;
`;
const SafetyScoreText = styled.Text`
  color: #FFFFFF; font-weight: bold; font-size: 14px;
`;

// --- NEW STYLED COMPONENTS FOR FILTERS & HERO (Fully Defined) ---
const AIHeroCard = styled.View`
  background-color: ${(props) => props.theme.card};
  border-radius: 16px;
  padding: 24px;
  margin: 16px;
  align-items: center;
`;
const FilterContainer = styled.View`
  padding-horizontal: 16px;
  margin-bottom: 8px;
`;
const FilterChip = styled.TouchableOpacity`
  background-color: ${(props) => (props.isActive ? props.theme.primary : props.theme.background)};
  padding: 8px 16px;
  border-radius: 20px;
  margin-right: 8px;
  flex-direction: row;
  align-items: center;
  border-width: 1px;
  border-color: ${(props) => (props.isActive ? props.theme.primary : props.theme.card)};
`;
const FilterChipText = styled.Text`
  color: ${(props) => (props.isActive ? "#FFFFFF" : props.theme.textSecondary)};
  font-weight: 600;
  margin-left: 6px;
`;

// --- EXPANDED MOCK DATA ---
const mockBuddies = [
  { id: 1, name: "Priya Sharma", gender: "female", status: "Online • Same route • 200m away", isOnline: true, safetyRating: 4.9, commonRoutes: 5, verificationStatus: "ID + Phone Verified", safetyScore: 95, trustLevel: "high" },
  { id: 2, name: "Arjun Patel", gender: "male", status: "Traveling • Connaught Place → Karol Bagh", isOnline: true, safetyRating: 4.8, commonRoutes: 3, verificationStatus: "Full Profile Verified", safetyScore: 88, trustLevel: "high" },
  { id: 3, name: "Kavya Desai", gender: "female", status: "Available • Metro Line 2", isOnline: true, safetyRating: 4.7, commonRoutes: 7, verificationStatus: "AI Verified Profile", safetyScore: 92, trustLevel: "high" },
  { id: 4, name: "Rohit Singh", gender: "male", status: "Offline • Last seen 45 min ago", isOnline: false, safetyRating: 4.6, commonRoutes: 2, verificationStatus: "Basic Verification", safetyScore: 82, trustLevel: "medium" },
  { id: 5, name: "Ananya Reddy", gender: "female", status: "Online • 800m away", isOnline: true, safetyRating: 4.9, commonRoutes: 8, verificationStatus: "Full Profile Verified", safetyScore: 96, trustLevel: "high" },
];

export default function BuddyScreen({ navigation }) {
  const theme = useTheme();
  const [filters, setFilters] = useState({ womenOnly: true, onlineNow: true, verified: false });

  const toggleFilter = (filterName) => setFilters(prev => ({ ...prev, [filterName]: !prev[filterName] }));

  const filteredBuddies = useMemo(() => {
    return mockBuddies.filter(buddy => {
      if (filters.womenOnly && buddy.gender !== 'female') return false;
      if (filters.onlineNow && !buddy.isOnline) return false;
      if (filters.verified && !buddy.verificationStatus.includes("Verified")) return false;
      return true;
    });
  }, [filters]);

  const handleConnect = (buddy) => Alert.alert(`Connect with ${buddy.name}?`, `Safety Score: ${buddy.safetyScore}/100`, [{ text: "Cancel" }, { text: "Send Request" }]);
  const getSafetyScoreColor = (score) => {
    if (score >= 90) return theme.success; if (score >= 75) return theme.warning; return theme.error;
  };

  const renderBuddyItem = ({ item }) => (
    <BuddyCard online={item.isOnline}>
      <BuddyAvatar online={item.isOnline}><Ionicons name={item.isOnline ? "person" : "person-outline"} size={24} color="#FFFFFF" /></BuddyAvatar>
      <BuddyInfo>
        <BuddyName>{item.name}</BuddyName>
        <BuddyStatus>{item.status}</BuddyStatus>
        <View style={{ flexDirection: "row", flexWrap: 'wrap' }}>
          <Badge color={theme.success} style={{ marginRight: 6, marginBottom: 6 }}><BadgeText>⭐ {item.safetyRating}</BadgeText></Badge>
          <Badge color={theme.primary} style={{ marginRight: 6, marginBottom: 6 }}><BadgeText>{item.commonRoutes} routes</BadgeText></Badge>
          {item.verificationStatus.includes("Verified") && (<Badge color={theme.accent}><BadgeText>✓ Verified</BadgeText></Badge>)}
        </View>
      </BuddyInfo>
      <View style={{ alignItems: "center" }}>
        <SafetyScoreCircle color={getSafetyScoreColor(item.safetyScore)}><SafetyScoreText>{item.safetyScore}</SafetyScoreText></SafetyScoreCircle>
        <Button selected={item.isOnline} onPress={() => handleConnect(item)} style={{ minWidth: 80, marginTop: 8, backgroundColor: item.isOnline ? theme.accent : theme.textSecondary, paddingVertical: 8, paddingHorizontal: 12 }}>
          <ButtonText selected={true} style={{ fontSize: 12 }}>{item.isOnline ? "Connect" : "Notify"}</ButtonText>
        </Button>
      </View>
    </BuddyCard>
  );

  return (
    <SafeAreaContainer>
      <HeaderWithBack>
        <BackButton onPress={() => navigation.goBack()}><BackButtonText>← Back</BackButtonText></BackButton>
        <Title>🤝 Travel Buddies</Title>
        <View style={{ width: 60 }} />
      </HeaderWithBack>

      <FlatList
        // --- ListHeaderComponent (Fully implemented) ---
        ListHeaderComponent={
          <>
            <AIHeroCard>
              <Ionicons name="sparkles" size={32} color={theme.primary} />
              <CardTitle style={{ marginTop: 8 }}>AI Buddy Matching</CardTitle>
              <CardText style={{ textAlign: 'center', marginBottom: 16 }}>
                Our AI finds compatible companions based on routes, safety preferences, and real-time availability.
              </CardText>
              <Button selected={true} onPress={() => Alert.alert("Searching...", "AI is finding matches...")}>
                <ButtonText selected={true}><Ionicons name="search" size={18} color="#FFFFFF" /> Find Compatible Buddies</ButtonText>
              </Button>
            </AIHeroCard>

            <FilterContainer>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <FilterChip isActive={filters.womenOnly} onPress={() => toggleFilter('womenOnly')}>
                  <Ionicons name="woman" size={16} color={filters.womenOnly ? "#FFFFFF" : theme.accent} />
                  <FilterChipText isActive={filters.womenOnly}>Women-only</FilterChipText>
                </FilterChip>
                <FilterChip isActive={filters.onlineNow} onPress={() => toggleFilter('onlineNow')}>
                  <Ionicons name="flash" size={16} color={filters.onlineNow ? "#FFFFFF" : theme.success} />
                  <FilterChipText isActive={filters.onlineNow}>Online Now</FilterChipText>
                </FilterChip>
                <FilterChip isActive={filters.verified} onPress={() => toggleFilter('verified')}>
                  <Ionicons name="shield-checkmark" size={16} color={filters.verified ? "#FFFFFF" : theme.primary} />
                  <FilterChipText isActive={filters.verified}>Verified</FilterChipText>
                </FilterChip>
              </ScrollView>
            </FilterContainer>

            <CardTitle style={{ paddingHorizontal: 16, marginTop: 16, marginBottom: 8 }}>
              {filteredBuddies.length} Buddies Found
            </CardTitle>
          </>
        }
        data={filteredBuddies}
        renderItem={renderBuddyItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
            <View style={{alignItems: 'center', marginTop: 50, paddingHorizontal: 20}}>
                <Text style={{color: theme.textPrimary, fontSize: 16, fontWeight: '600'}}>No buddies match your criteria.</Text>
                <Text style={{color: theme.textSecondary, marginTop: 8, textAlign: 'center'}}>Try adjusting your filters to find more people nearby.</Text>
            </View>
        }
      />
    </SafeAreaContainer>
  );
}