import { Redirect } from "expo-router";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";

/** Porta de entrada: quem já tem conta vai direto para o Início. */
export default function Entry() {
  const outside = useStore(app, (s) => s.fan === "fora");
  return <Redirect href={outside ? "/boas-vindas" : "/inicio"} />;
}
