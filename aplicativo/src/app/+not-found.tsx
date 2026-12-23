import { Redirect } from "expo-router";

/** Endereço que não existe volta para a entrada. */
export default function NotFound() {
  return <Redirect href="/" />;
}
