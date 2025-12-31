import { prisma } from "@/lib/db";
export const revalidate = 60;
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShopItemForm } from "./_components/ShopItemForm";
import { ShopItemRow } from "./_components/ShopItemRow";
import { AwardPointsForm } from "./_components/AwardPointsForm";

export default async function ManageShopPage() {
  const items = await prisma.shopItem.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Shop</h1>
        <p className="text-muted-foreground">
          Add new items and manage the shop inventory.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN - FORMS */}
        <div className="space-y-6">
          <ShopItemForm />
          <AwardPointsForm />
        </div>

        {/* RIGHT COLUMN - ITEMS LIST */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Shop Inventory ({items.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {items.map((item) => (
                <ShopItemRow key={item.id} item={item} />
              ))}
              {items.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No items in the shop yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
