"use client";

import { Provider } from "react-redux";
import { store, persistor } from "@/redux/store";
import { PersistGate } from "redux-persist/integration/react";
import { ReactNode } from "react";
import { Toaster } from "sonner";

const Providers = ({ children }: { children: ReactNode }) => {
  return (
    <Provider store={store}>
      {/* Wait for persisted state (e.g. the selected target language) to
          rehydrate before rendering, so the client markup matches the SSR
          output and React does not report a hydration mismatch. */}
      <PersistGate loading={null} persistor={persistor}>
        {children}
      </PersistGate>
      <Toaster richColors position="top-center" duration={3000} />
    </Provider>
  );
};

export default Providers;
