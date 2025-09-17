// src/screens/ProfileScreenStyles.js
import styled from "styled-components/native";

export const ProfileHeader = styled.View`
  align-items: center;
  padding: 24px;
  background-color:${(props) => props.theme.card};
  margin: 16px;
  border-radius: 16px;
  border-width: 1px;
  border-color: #e2e8f0;
`;

export const ProfileAvatar = styled.View`
  background-color: #3498db; /* Or use theme: ${(props) => props.theme.primary}; */
  width: 100px;
  height: 100px;
  border-radius: 50px;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
`;

export const ProfileName = styled.Text`
  font-family: "Inter-Bold"; /* Ensure this font is loaded in your project */
  font-size: 24px;
  color: ${(props) => props.theme.textPrimary};
  margin-bottom: 8px;
`;

export const ProfileEmail = styled.Text`
  font-family: "Inter-Regular"; /* Ensure this font is loaded in your project */
  font-size: 16px;
  color: #64748b; /* Or use theme: ${(props) => props.theme.textSecondary}; */
  margin-bottom: 16px;
`;

export const StatsRow = styled.View`
  flex-direction: row;
  justify-content: space-around;
  width: 100%;
`;

export const StatItem = styled.View`
  align-items: center;
`;

export const StatNumber = styled.Text`
  font-family: "Inter-Bold"; /* Ensure this font is loaded in your project */
  font-size: 20px;
  color: #3498db; /* Or use theme: ${(props) => props.theme.primary}; */
`;

export const StatLabel = styled.Text`
  font-family: "Inter-Regular"; /* Ensure this font is loaded in your project */
  font-size: 12px;
  color: #64748b; /* Or use theme: ${(props) => props.theme.textSecondary}; */
  margin-top: 4px;
`;

export const SettingItem = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
`;

export const SettingLeft = styled.View`
  flex-direction: row;
  align-items: center;
  flex: 1;
`;

export const SettingIcon = styled.View`
  width: 40px;
  height: 40px;
  border-radius: 20px;
  background-color: ${(props) => props.color || '#3498db'}; /* Or use theme: props.theme.primary */
  align-items: center;
  justify-content: center;
  margin-right: 16px;
`;

export const SettingText = styled.Text`
  font-family: "Inter-Medium"; /* Ensure this font is loaded in your project */
  font-size: 16px;
  color: ${(props) => props.theme.textPrimary}; 
  flex: 1;
`;

export const ToggleRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
`;

export const ToggleLabel = styled.Text`
  font-family: "Inter-Medium"; /* Ensure this font is loaded in your project */
  font-size: 16px;
  color: ${(props) => props.theme.textPrimary}; 
  flex: 1;
`;