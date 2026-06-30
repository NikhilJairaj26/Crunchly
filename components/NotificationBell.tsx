"use client";

import { useEffect, useState } from "react";

import {
  Bell,
  Heart,
  MessageCircle,
  UserPlus,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Notification = {
  id: number;
  type: string;
  read: boolean;

  actor: {
    username: string;
    avatarUrl: string | null;
  };

  recipe?: {
    title: string;
  };
};

export default function NotificationBell() {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => res.json())
      .then(setNotifications);
  }, []);

  const unread =
    notifications.filter(
      (n) => !n.read
    ).length;

  async function handleOpen() {
    await fetch(
      "/api/notifications/read",
      {
        method: "PATCH",
      }
    );

    setNotifications((prev) =>
      prev.map((n) => ({
        ...n,
        read: true,
      }))
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={handleOpen}
          className="
            relative
            w-11
            h-11
            rounded-full
            border
            flex
            items-center
            justify-center
            hover:bg-slate-50
          "
        >
          <Bell size={20} />

          {unread > 0 && (
            <span
              className="
                absolute
                -top-1
                -right-1
                h-5
                min-w-5
                px-1
                rounded-full
                bg-amber-600
                text-white
                text-xs
                flex
                items-center
                justify-center
              "
            >
              {unread}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80"
      >
        <div className="p-2 font-semibold border-b">
          Notifications
        </div>

        {notifications.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No notifications yet.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className="
                flex
                gap-3
                p-4
                border-b
                hover:bg-slate-50
              "
            >
              {n.type === "LIKE" && (
                <Heart
                  size={18}
                  className="text-red-500"
                />
              )}

              {n.type === "COMMENT" && (
                <MessageCircle
                  size={18}
                  className="text-blue-500"
                />
              )}

              {n.type === "FOLLOW" && (
                <UserPlus
                  size={18}
                  className="text-amber-600"
                />
              )}

              <div className="text-sm">
                <span className="font-medium">
                  {n.actor.username}
                </span>

                {n.type === "LIKE" &&
                  " liked your recipe."}

                {n.type === "COMMENT" &&
                  " commented on your recipe."}

                {n.type === "FOLLOW" &&
                  " followed you."}
              </div>
            </div>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}