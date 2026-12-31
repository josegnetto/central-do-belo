import { notFound } from "next/navigation";

/**
 * Endereço com três partes ou mais, que nenhuma página atende. Sem isto, o
 * leitor veria o aviso padrão do Next: em inglês e sem o menu do site.
 */
export default function UnknownAddress() {
  notFound();
}
