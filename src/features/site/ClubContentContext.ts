import { createContext, useContext } from "react";
import type { ClubContent } from "../../data/content-loader";
export const ClubContentContext = createContext<ClubContent | null>(null);
export function useClubContent() {
  const content = useContext(ClubContentContext);
  if (!content) throw new Error("Missing club content provider");
  return content;
}
