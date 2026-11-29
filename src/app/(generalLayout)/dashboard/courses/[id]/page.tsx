import AContainer from "@/components/AContainer";
import { Metadata } from "next";
import CourseDetailContainer from "./_components/CourseDetailContainer";

export const metadata: Metadata = {
  title: "Course translations",
};

const CourseDetailPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  return (
    <main>
      <AContainer>
        <CourseDetailContainer courseId={id} />
      </AContainer>
    </main>
  );
};

export default CourseDetailPage;
