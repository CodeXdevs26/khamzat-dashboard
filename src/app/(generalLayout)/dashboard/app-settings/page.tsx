import AContainer from "@/components/AContainer";
import PageTitle from "@/components/others/PageTitle";
import { Metadata } from "next";
import AppSettingsForm from "./_components/AppSettingsForm";

export const metadata: Metadata = {
  title: "App Settings",
};

const AppSettingsPage = () => {
  return (
    <main>
      <AContainer>
        <PageTitle
          title="App Settings"
          subTitle="Configure the paywall and access rules for the mobile app."
        />
        <AppSettingsForm />
      </AContainer>
    </main>
  );
};

export default AppSettingsPage;
