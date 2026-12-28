"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getSocket } from "@/lib/socket";

export function KickedListener() {
  const router = useRouter();

  useEffect(() => {
    const socket = getSocket();
    const onKicked = () => {
      alert("Le commissaire-priseur vous a exclu de cette salle.");
      router.push("/");
    };
    socket.on("room:kicked", onKicked);
    return () => {
      socket.off("room:kicked", onKicked);
    };
  }, [router]);

  return null;
}
