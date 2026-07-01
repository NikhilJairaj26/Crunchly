"use client";

import {
  useEffect,
  useState,
  useRef,
} from "react";

import KitchenBell from "./KitchenBell";
import KitchenReceipt from "./KitchenReceipt";

type Notification = {
  id: number;
  type: string;
  read: boolean;
  createdAt: string;

  actor: {
    username: string;
    avatarUrl: string | null;
  };

  recipe?: {
    title: string;
    slug: string;
  };
};

export default function NotificationBell() {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  const [bellOpen, setBellOpen] =
    useState(false);

  const [receiptOpen, setReceiptOpen] =
    useState(false);

  const containerRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => res.json())
      .then(setNotifications);
  }, []);

  const unread =
    notifications.filter(
      (n) => !n.read
    ).length;

  async function openNotifications() {
    if (receiptOpen) {
      setReceiptOpen(false);

      setTimeout(() => {
        setBellOpen(false);
      }, 150);

      return;
    }

    setBellOpen(true);

    setTimeout(() => {
      setReceiptOpen(true);
    }, 550);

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

  async function clearNotifications() {
    await fetch(
      "/api/notifications/clear",
      {
        method: "DELETE",
      }
    );

    setNotifications([]);
  }

  useEffect(() => {
    function handleClick(
      event: MouseEvent
    ) {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target as Node
        )
      ) {
        setReceiptOpen(false);

        setTimeout(() => {
          setBellOpen(false);
        }, 150);
      }
    }

    function handleEscape(
      event: KeyboardEvent
    ) {
      if (event.key === "Escape") {
        setReceiptOpen(false);

        setTimeout(() => {
          setBellOpen(false);
        }, 150);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative"
    >
      <KitchenBell
        unread={unread}
        open={bellOpen}
        onClick={openNotifications}
      />

      <KitchenReceipt
        open={receiptOpen}
        notifications={
          notifications
        }
        onClear={
          clearNotifications
        }
      />
    </div>
  );
}