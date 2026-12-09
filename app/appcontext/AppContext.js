"use client";

import React, { createContext, useState, useEffect } from "react";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  //---------------for production----------------

  const [baseUrl, setBaseUrl] = useState("http://alleimran.btsportfolio2026.com/backend/public/api");


  const [baseUrlForFile, setBaseUrlForFile] = useState(
    "http://alleimran.btsportfolio2026.com/backend/public/storage",
  );

  //---------------for development----------------
  // const [baseUrl, setBaseUrl] = useState("http://127.0.0.1:8000/api");

  // const [baseUrlForFile, setBaseUrlForFile] = useState(
  //   "http://127.0.0.1:8000/storage",
  // );

  const [adminToken, setAdminToken] = useState(null);
  const [customerToken, setCustomerToken] = useState(null);
  const [sellerToken, setSellerToken] = useState(null);
  const [handlerToken, setHandlerToken] = useState(null);

  const [loggedInSeller, setLoggedInSeller] = useState(null);
  const [loggedInHandler, setLoggedInHandler] = useState(null);

  useEffect(() => {
    setAdminToken(localStorage.getItem("adminToken") || null);
    setCustomerToken(localStorage.getItem("customerToken") || null);
    setSellerToken(localStorage.getItem("sellerToken") || null);
    setHandlerToken(localStorage.getItem("handlerToken") || null);
  }, []);

  useEffect(() => {
    const seller = localStorage.getItem("loggedInSeller");
    const handler = localStorage.getItem("loggedInHandler");

    setLoggedInSeller(seller ? JSON.parse(seller) : null);
    setLoggedInHandler(handler ? JSON.parse(handler) : null);
  }, []);

  const [loggedInCustomer, setLoggedInCustomer] = useState(() => {
    if (typeof window === "undefined") return null;
    const customer = localStorage.getItem("loggedInCustomer");
    return customer ? JSON.parse(customer) : null;
  });

  // Seller and restaurant details
  const [restaurant, setRestaurant] = useState(null);

  return (
    <AppContext.Provider
      value={{
        baseUrl,
        baseUrlForFile,
        adminToken,
        customerToken,
        sellerToken,
        handlerToken,
        loggedInSeller,
        loggedInHandler,
        loggedInCustomer,

        setLoggedInCustomer,
        setBaseUrl,
        setBaseUrlForFile,
        setAdminToken,
        setSellerToken,
        setHandlerToken,
        setCustomerToken,
        setLoggedInSeller,
        setLoggedInHandler,
        restaurant,
        setRestaurant,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;