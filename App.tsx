import React, { createContext, useContext, useMemo, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createDrawerNavigator, DrawerContentScrollView, DrawerItem } from "@react-navigation/drawer";
import { View, Text, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";

// Screens
import LoginScreen from "./app/login";
import AddMedicineScreen from "./app/index";   // este será tu home implícito
import ListScreen from "./app/lista";
import HistoryScreen from "./app/historial";
import ProfileScreen from "./app/perfil";

// -------- Contexto de sesión --------
type UserSession =
  | { mode: "guest"; id: "guest" }
  | null;

type AuthContextType = {
  user: UserSession;
  signInAsGuest: () => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);
export const useAuth = () => useContext(AuthContext)!;

// -------- Navegación --------
const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

function DrawerContent(props: any) {
  const { signOut } = useAuth();

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1, paddingTop: 12 }}>
      <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
        <Text style={styles.logo}>MedTime</Text>
        <Text style={{ color: "#999" }}>Modo invitado</Text>
      </View>

      <DrawerItem label="Agregar medicamento" onPress={() => props.navigation.navigate("Agregar")} />
      <DrawerItem label="Lista de medicamentos" onPress={() => props.navigation.navigate("Lista")} />
      <DrawerItem label="Historial de medicamentos" onPress={() => props.navigation.navigate("Historial")} />
      <DrawerItem label="Perfil" onPress={() => props.navigation.navigate("Perfil")} />

      <View style={{ flex: 1 }} />
      <DrawerItem
        label="Cerrar sesión"
        labelStyle={{ color: "#b00020", fontWeight: "600" }}
        onPress={signOut}
      />
    </DrawerContentScrollView>
  );
}

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerTitle: "MedTime",
        drawerPosition: "right",
      }}
      drawerContent={(p) => <DrawerContent {...p} />}
    >
      <Drawer.Screen name="Agregar" component={AddMedicineScreen} />
      <Drawer.Screen name="Lista" component={ListScreen} />
      <Drawer.Screen name="Historial" component={HistoryScreen} />
      <Drawer.Screen name="Perfil" component={ProfileScreen} />
    </Drawer.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState<UserSession>(null);

  const auth = useMemo<AuthContextType>(
    () => ({
      user,
      signInAsGuest: () => setUser({ mode: "guest", id: "guest" }),
      signOut: () => setUser(null),
    }),
    [user]
  );

  return (
    <AuthContext.Provider value={auth}>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user === null ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <Stack.Screen name="Root" component={DrawerNavigator} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}

const styles = StyleSheet.create({
  logo: { fontSize: 22, fontWeight: "800", marginBottom: 4 }
});
