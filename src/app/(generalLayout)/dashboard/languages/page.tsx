import AContainer from "@/components/AContainer";
import PageTitle from "@/components/others/PageTitle";
import { Metadata } from "next";
import LanguagesContainer from "./_components/LanguagesContainer";

export const metadata: Metadata = {
  title: "Languages",
};

const LanguagesPage = () => {
  return (
    <main>
      <AContainer>
        <PageTitle
          title="Languages"
          subTitle="Manage the languages that can be learned (target) or used as the explanation language (base)."
        />
        <LanguagesContainer />
      </AContainer>
    </main>
  );
};

export default LanguagesPage;
