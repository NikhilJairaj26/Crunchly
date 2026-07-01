"use client";

import Link from "next/link";
import Image from "next/image";

import { motion } from "framer-motion";

import {
  ChevronRight,
  ChefHat,
  UtensilsCrossed,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

type Props = {
  href: string;

  type: "recipe" | "user";

  title: string;

  subtitle?: string;

  imageUrl?: string | null;

  avatarUrl?: string | null;

  onClick?: () => void;
};

export default function SearchRow({
  href,
  type,
  title,
  subtitle,
  imageUrl,
  avatarUrl,
  onClick,
}: Props) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
    >
      <Link
        href={href}
        onClick={onClick}
        className="
          flex
          items-center
          gap-3

          border-b
          border-dashed
          border-stone-300

          px-5
          py-4

          transition

          hover:bg-amber-50
        "
      >
        {/* Left */}

        <div className="shrink-0">
          {type === "recipe" ? (
            imageUrl ? (
              <Image
                src={imageUrl}
                alt={title}
                width={42}
                height={42}
                className="
                  h-[42px]
                  w-[42px]
                  rounded-md
                  object-cover
                  border
                  border-stone-300
                "
              />
            ) : (
              <div
                className="
                  flex
                  h-[42px]
                  w-[42px]
                  items-center
                  justify-center
                  rounded-md
                  border
                  border-stone-300
                  bg-amber-100
                "
              >
                <UtensilsCrossed
                  size={18}
                  className="text-amber-700"
                />
              </div>
            )
          ) : (
            <Avatar>
              <AvatarImage src={avatarUrl ?? ""} />

              <AvatarFallback>
                <ChefHat size={16} />
              </AvatarFallback>
            </Avatar>
          )}
        </div>

        {/* Text */}

        <div className="flex-1">
          <p
            className="
              text-sm
              font-bold
              text-stone-800
              line-clamp-1
            "
          >
            {title}
          </p>

          {subtitle && (
            <p
              className="
                mt-1
                text-xs
                text-stone-500
                line-clamp-1
              "
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Right */}

        <ChevronRight
          size={16}
          className="text-stone-400"
        />
      </Link>
    </motion.div>
  );
}