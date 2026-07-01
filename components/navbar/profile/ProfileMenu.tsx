"use client";

import { useEffect, useRef, useState } from "react";

import ChefButton from "./ChefButton";
import KitchenMenu from "./KitchenMenu";

type Props = {
  username: string;
};

export default function ProfileMenu({
  username,
}: Props) {
  const [open, setOpen] =
    useState(false);

  const containerRef =
    useRef<HTMLDivElement>(null);

  function toggleMenu() {
    setOpen((prev) => !prev);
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
        setOpen(false);
      }
    }

    function handleEscape(
      event: KeyboardEvent
    ) {
      if (event.key === "Escape") {
        setOpen(false);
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
      <ChefButton
        open={open}
        onClick={toggleMenu}
      />

      <KitchenMenu
        open={open}
        username={username}
      />
    </div>
  );
}