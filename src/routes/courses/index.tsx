import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchCourses } from "@/server/fn/public";
import { PageHeading } from "@/components/ui";

export const Route = createFileRoute("/courses/")({
  loader: () => fetchCourses(),
  component: CoursesPage,
});

function CoursesPage() {
  const courses = Route.useLoaderData();

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <PageHeading title="Courses" lede="Where the Cup is contested." />
      <ul className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {courses.map((course) => (
          <li key={course.id}>
            <Link
              to="/courses/$courseId"
              params={{ courseId: String(course.id) }}
              className="block border border-masters-green/30 px-5 py-5 hover:bg-masters-green hover:text-masters-cream transition"
            >
              <p className="font-serif text-xl">{course.name}</p>
              <p className="text-xs uppercase tracking-widest opacity-70 mt-1">
                {course.venueName}
              </p>
              <p className="text-xs mt-2">
                Par {course.par} · {course.holeCount} holes
                {course.slopeRating ? ` · Slope ${course.slopeRating}` : ""}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
