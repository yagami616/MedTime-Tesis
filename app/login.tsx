import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { AntDesign } from "@expo/vector-icons";
import { useAuth } from "../App";
import { signInWithGoogle } from "../src/lib/auth";

export default function LoginScreen() {
  const { signInAsGuest } = useAuth();

  const onGoogle = async () => {
    try {
      await signInWithGoogle(); // abrirá el navegador y volverá a la app
      // cuando vuelva, App.tsx capturará la sesión y navegará al Drawer
    } catch (e: any) {
      console.warn(e?.message ?? e);
    }
  };

  return (
    <View style={styles.container}>
      {/* LOGO */}
      <Image
        source={require("../assets/img/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Google */}
      <TouchableOpacity style={[styles.btn, styles.google]} onPress={onGoogle}>
        <AntDesign name="google" size={18} color="#fff" />
        <Text style={styles.btnText}>Iniciar sesión con Google</Text>
      </TouchableOpacity>

      {/* Invitado */}
      <TouchableOpacity style={[styles.btn, styles.guest]} onPress={signInAsGuest}>
        <Text style={styles.btnText}>Ingresar como invitado</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
  logo: { width: 220, height: 110, marginBottom: 12 },
  btn: {
    width: "100%",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  google: { backgroundColor: "#DB4437" }, // rojo Google
  guest: { backgroundColor: "#9e9e9e" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
