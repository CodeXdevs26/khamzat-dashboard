import AContainer from "@/components/AContainer";
import { Metadata } from "next";
import PageTitle from "@/components/others/PageTitle";
import VocabularyContainer from "./_components/VocabularyContainer";

export const metadata: Metadata = {
  title: "Vocabulary",
};

const VocabularyPage = () => {
  return (
    <main>
      <AContainer>
        <PageTitle
          title="Vocabulary"
          subTitle="Manage the words learners collect while climbing the towers."
        />
        <VocabularyContainer />
      </AContainer>
    </main>
  );
};

export default VocabularyPage;
