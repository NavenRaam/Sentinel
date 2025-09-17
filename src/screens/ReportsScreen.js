import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styled, { useTheme } from "styled-components/native";
import {
  SafeAreaContainer,
  HeaderWithBack,
  BackButton,
  BackButtonText,
  Title,
} from "../components/StyledComponents";

// --- New, simple styled components for the placeholder ---

const PlaceholderContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 24px;
`;

const PlaceholderIcon = styled.View`
  width: 100px;
  height: 100px;
  border-radius: 50px;
  background-color: ${(props) => props.theme.card};
  justify-content: center;
  align-items: center;
  margin-bottom: 24px;
`;

const PlaceholderTitle = styled.Text`
  font-size: 22px;
  font-weight: bold;
  color: ${(props) => props.theme.textPrimary};
  text-align: center;
  margin-bottom: 12px;
`;

const PlaceholderText = styled.Text`
  font-size: 16px;
  color: ${(props) => props.theme.textSecondary};
  text-align: center;
  line-height: 24px;
`;

export default function ReportsScreen({ navigation }) {
  const theme = useTheme(); // Hook to get theme colors for the icon

  return (
    <SafeAreaContainer>
      <HeaderWithBack>
        <BackButton onPress={() => navigation.goBack()}>
          <BackButtonText>← Back</BackButtonText>
        </BackButton>
        <Title>🚨 Community Reports</Title>
        {/* Empty view for spacing to keep title centered */}
        <View style={{ width: 60 }} />
      </HeaderWithBack>

      {/* --- The main return now only shows the placeholder content --- */}
      <PlaceholderContainer>
        <PlaceholderIcon>
          <Ionicons
            name="construct-outline"
            size={50}
            color={theme.primary}
          />
        </PlaceholderIcon>

        <PlaceholderTitle>Feature Under Development</PlaceholderTitle>

        <PlaceholderText>
          The AI-powered Community Reports feature is coming in a future upgrade!
          {"\n\n"}
          Soon, you'll be able to view and submit real-time safety alerts to
          help strengthen the Sentinel network.
        </PlaceholderText>
      </PlaceholderContainer>
    </SafeAreaContainer>
  );
}