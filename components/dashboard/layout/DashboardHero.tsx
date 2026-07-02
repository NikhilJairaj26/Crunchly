import { ChefHat, Plus } from "lucide-react";

import DashboardChip from "../shared/DashboardChip";
import DashboardHeading from "../shared/DashboardHeading";
import DashboardIconButton from "../shared/DashboardIconButton";
import DashboardPanel from "../shared/DashboardPanel";

export default function DashboardHero() {
  return (
    <DashboardPanel
      className="
        relative
        overflow-hidden
        px-10
        py-12
      "
    >

      <div
        className="
          absolute
          -top-24
          -right-24

          h-80
          w-80

          rounded-full

          bg-gradient-to-br
          from-amber-300/30
          to-orange-300/10

          blur-3xl
        "
      />

      <div
        className="
          absolute

          bottom-0

          left-0

          h-48

          w-full

          bg-gradient-to-t

          from-amber-50/50

          to-transparent
        "
      />

      <div
        className="
          relative

          flex

          flex-col

          gap-12

          lg:flex-row

          lg:justify-between

          lg:items-center
        "
      >

        <div className="space-y-8">

          <DashboardChip>
            <ChefHat
              size={16}
              className="mr-2"
            />
            Welcome Back Chef
          </DashboardChip>

          <DashboardHeading
            title="What's Cooking Today?"
            description="Explore delicious recipes from talented chefs around the world, save your favourites and inspire the CrunchLy kitchen."
          />

        </div>

        <DashboardIconButton
          href="/recipes/new"
          icon={<Plus size={20} />}
        >
          Share Today's Special
        </DashboardIconButton>

      </div>

    </DashboardPanel>
  );
}