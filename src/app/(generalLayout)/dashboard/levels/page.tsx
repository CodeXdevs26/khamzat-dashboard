import AContainer from "@/components/AContainer";
import { Metadata } from "next";
import LevelsContainer from "./_components/LevelsContainer";
import PageTitle from "@/components/others/PageTitle";

export const metadata: Metadata = {
  title: "Towers",
};

const LevelsPage = () => {
  return (
    <main>
      <AContainer>
        <PageTitle
          title="Towers Overview"
          subTitle="Create and manage learning towers, set their order, and upload a cover image for each tower."
        />
        <LevelsContainer />
      </AContainer>
    </main>
  );
};

export default LevelsPage;
