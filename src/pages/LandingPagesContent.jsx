import React from "react";
import { ToastContainer } from "react-toastify";
import { LpContent } from "../components/LandingPages/LpContent";

export const LandingPagesContent = () => (
  <div className="main-content">
    <div className="page-content">
      <div className="container-fluid">
        <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} />
        <LpContent />
      </div>
    </div>
  </div>
);
