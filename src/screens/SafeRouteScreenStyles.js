import styled, { css } from "styled-components/native";

// A floating panel for the top of the screen
export const TopPanel = styled.View`
  position: absolute;
  top: 60px; /* Adjust as needed to be below the header */
  left: 16px;
  right: 16px;
  background-color: ${(props) => props.theme.card};
  padding: 16px;
  border-radius: 16px;
  elevation: 10;
  shadow-color: #000;
  shadow-opacity: 0.3;
  shadow-radius: 10px;
`;

// A container for the input fields with icons
export const InputContainer = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${(props) => props.theme.background};
  border-radius: 12px;
  padding-horizontal: 12px;
  margin-bottom: 8px;
`;

// A floating panel for the bottom of the screen
export const BottomSheetContainer = styled.View`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: ${(props) => props.theme.card};
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
  padding: 16px;
  padding-bottom: 32px; /* Extra padding for home indicator */
  elevation: 10;
`;

// A card for each route option (Safest, Balanced, Fastest)
export const RouteOptionCard = styled.TouchableOpacity`
  background-color: ${(props) => props.theme.background};
  border-radius: 12px;
  padding: 12px;
  margin-right: 8px;
  width: 150px;
  border-width: 2px;
  border-color: ${(props) => (props.isSelected ? props.theme.primary : "transparent")};
`;

export const RouteTitle = styled.Text`
  color: ${(props) => props.theme.textPrimary};
  font-size: 16px;
  font-weight: bold;
`;

export const RouteInfoText = styled.Text`
  color: ${(props) => props.theme.textSecondary};
  font-size: 12px;
`;

// A visual bar to represent the safety score
export const SafetyBar = styled.View`
  height: 6px;
  width: 100%;
  background-color: #333;
  border-radius: 3px;
  margin-top: 8px;
  overflow: hidden;
`;

export const SafetyBarProgress = styled.View`
  height: 6px;
  width: ${(props) => props.score}%;
  background-color: ${(props) => props.color};
  border-radius: 3px;
`;