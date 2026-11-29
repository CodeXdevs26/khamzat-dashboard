import AContainer from "@/components/AContainer";
import PageTitle from "@/components/others/PageTitle";
import { Metadata } from "next";
import CoursesContainer from "./_components/CoursesContainer";

export const metadata: Metadata = {
  title: "Courses",
};

const CoursesPage = () => {
  return (
    <main>
      <AContainer>
        <PageTitle
          title="Courses"
          subTitle="Pair a target language with a base language, publish courses and track enrolment."
        />
        <CoursesContainer />
      </AContainer>
    </main>
  );
};

export default CoursesPage;
