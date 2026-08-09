import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createPlayer, fetchUserOptions } from "@/server/fn/admin";
import { emptyPlayer, PlayerForm } from "@/components/admin/PlayerForm";
import { PageHeading } from "@/components/ui";

export const Route = createFileRoute("/admin/players/new")({
  loader: () => fetchUserOptions(),
  component: NewPlayerPage,
});

function NewPlayerPage() {
  const router = useRouter();
  const users = Route.useLoaderData();
  const create = useServerFn(createPlayer);

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <PageHeading eyebrow="Player Profiles" title="New Player" />
      <div className="mt-8">
        <PlayerForm
          initial={emptyPlayer}
          users={users}
          submitLabel="Create player"
          onCancel={() => router.navigate({ to: "/admin/players" })}
          onSubmit={async (values) => {
            const created = await create({ data: values });
            await router.invalidate();
            router.navigate({
              to: "/admin/players/$playerId",
              params: { playerId: String(created.id) },
            });
          }}
        />
      </div>
    </div>
  );
}
