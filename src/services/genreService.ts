import { supabaseDataApi } from "./supabaseClient";
import type { Genero } from "../types/movie";

export async function listarGeneros(): Promise<Genero[]> {
  const { data } = await supabaseDataApi.get<Genero[]>("/rest/v1/generos", {
    params: { select: "id,nombre", order: "nombre.asc" },
  });
  return data;
}
