import AContainer from "@/components/AContainer";
import { Metadata } from "next";
import PageTitle from "@/components/others/PageTitle";
import SubscribersContainer from "./_components/SubscribersContainer";

export const metadata: Metadata = {
  title: "Subscribers",
};

const SubscribersPage = () => {
  return (
    <main>
      <AContainer>
        <PageTitle
          title="Subscribers"
          subTitle="Track trials, paid plans and billing issues across the app stores."
        />
        <SubscribersContainer />
      </AContainer>
    </main>
  );
};

export default SubscribersPage;
