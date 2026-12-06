"use client"

import { ToastContainer } from "react-toastify"

export default function ToastProvider() {
  return (
    <ToastContainer
      position="top-right"
      autoClose={4000}
      hideProgressBar
      toastClassName="!rounded-lg !font-sans !text-sm"
    />
  )
}
