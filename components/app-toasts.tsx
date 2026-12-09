"use client";

import { ToastContainer, Slide } from "react-toastify";

export function AppToasts() {
  return (
    <ToastContainer
      position="top-center"
      theme="colored"
      transition={Slide}
      hideProgressBar
      autoClose={4500}
      closeOnClick
      pauseOnHover
      limit={3}
    />
  );
}
