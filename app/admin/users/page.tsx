import { UserSearch } from "./_components/UserSearch";

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Creators</h1>
        <p className="text-muted-foreground">
          Search for users and verify them to allow course creation.
        </p>
      </div>

      <UserSearch roleType="creator" />
    </div>
  );
}
