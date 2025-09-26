export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  Log: undefined;
  Login: undefined;
  Register: undefined;
  ChangePassword: undefined;
  Property: undefined;
  AllProperty: undefined;
  PropertyDetails: { propertyId: string };
  Map: undefined;
  Message1: undefined;
  Message2: undefined;
  AudioCall: undefined;
  VideoCall: undefined;
  Profile: undefined;
  Notification: undefined;
  Comment: undefined;
  Setting: undefined;
  PrivacyPolicy: undefined;
  Logout: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ChangePassword: undefined;
};

export type MainStackParamList = {
  Home: undefined;
  Property: undefined;
  AllProperty: undefined;
  Profile: undefined;
  Notification: undefined;
  Setting: undefined;
};

export type MessageStackParamList = {
  Message1: undefined;
  Message2: undefined;
  AudioCall: undefined;
  VideoCall: undefined;
};