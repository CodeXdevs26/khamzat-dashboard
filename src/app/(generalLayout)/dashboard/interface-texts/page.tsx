import AContainer from "@/components/AContainer";
import PageTitle from "@/components/others/PageTitle";
import { Metadata } from "next";
import InterfaceTextsContainer from "./_components/InterfaceTextsContainer";

export const metadata: Metadata = {
  title: "Interface Texts",
};

const InterfaceTextsPage = () => {
  return (
    <main>
      <AContainer>
        <PageTitle
          title="Interface Texts"
          subTitle="The English texts of the mobile app. Translations of interface texts are edited per course on the course page."
        />
        <InterfaceTextsContainer />
      </AContainer>
    </main>
  );
};

export default InterfaceTextsPage;
