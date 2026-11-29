import {
  BookOpenText,
  NotebookPen,
  Layers3,
  Settings,
  UserRoundCog,
  CircleHelp,
  Images,
  SlidersHorizontal,
  GraduationCap,
  Languages,
  Type,
  BookA,
  CreditCard,
} from "lucide-react";

type TNavMain = {
  title: string;
  url: string;
  icon: React.ReactNode;
}[];

export const navItems: TNavMain = [
  {
    title: "User Management",
    url: "/dashboard/user-management",
    icon: <UserRoundCog />,
  },
  {
    title: "Courses",
    url: "/dashboard/courses",
    icon: <GraduationCap />,
  },
  {
    title: "Languages",
    url: "/dashboard/languages",
    icon: <Languages />,
  },
  {
    title: "Interface Texts",
    url: "/dashboard/interface-texts",
    icon: <Type />,
  },
  {
    title: "Towers",
    url: "/dashboard/levels",
    icon: <Layers3 />,
  },
  {
    title: "Chapters",
    url: "/dashboard/chapters",
    icon: <BookOpenText />,
  },
  {
    title: "Lessons",
    url: "/dashboard/lessons",
    icon: <NotebookPen />,
  },
  {
    title: "Questions",
    url: "/dashboard/questions",
    icon: <CircleHelp />,
  },
  {
    title: "Vocabulary",
    url: "/dashboard/vocabulary",
    icon: <BookA />,
  },
  {
    title: "Subscribers",
    url: "/dashboard/subscribers",
    icon: <CreditCard />,
  },
  {
    title: "Mascots",
    url: "/dashboard/mascots",
    icon: <Images />,
  },
  {
    title: "App Settings",
    url: "/dashboard/app-settings",
    icon: <SlidersHorizontal />,
  },
  {
    title: "Settings",
    url: "/dashboard/settings",
    icon: <Settings />,
  },
];
