"use client";
import StatCard from "@/components/others/StatCard";
import {
  BookOpen,
  Hourglass,
  Layers3,
  NotebookPen,
  Star,
  User,
} from "lucide-react";

const TopStats = ({
  data,
}: {
  data: {
    totalUsers: number;
    totalLevels: number;
    totalLessons: number;
    totalCourses: number;
    publishedCourses: number;
    activeSubscribers: number;
    trials: number;
  };
}) => {
  return (
    <section>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Users"
          icon={<User />}
          value={data.totalUsers || 0}
        />
        <StatCard
          title="Total Towers"
          icon={<Layers3 />}
          value={data.totalLevels || 0}
        />
        <StatCard
          title="Total Lessons"
          icon={<NotebookPen />}
          value={data.totalLessons || 0}
        />
        <StatCard
          title="Courses"
          icon={<BookOpen />}
          value={`${data.publishedCourses || 0} / ${data.totalCourses || 0}`}
        />
        <StatCard
          title="Active Subscribers"
          icon={<Star />}
          value={data.activeSubscribers || 0}
        />
        <StatCard
          title="Trials"
          icon={<Hourglass />}
          value={data.trials || 0}
        />
      </div>
    </section>
  );
};

export default TopStats;
