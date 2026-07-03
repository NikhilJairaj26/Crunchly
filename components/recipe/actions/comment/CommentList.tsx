"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import CommentItem from "./CommentItem";
import { Comment } from "./types";

type Props = {
  comments: Comment[];
  loading: boolean;
};

export default function CommentList({
  comments,
  loading,
}: Props) {
  if (loading) {
    return (
      <p
        className="
          py-4

          text-sm

          text-kitchen-text-muted
        "
      >
        Loading comments...
      </p>
    );
  }

  if (comments.length === 0) {
    return (
      <p
        className="
          py-4

          text-sm

          text-kitchen-text-muted
        "
      >
        No comments yet — be the first to add your notes.
      </p>
    );
  }

  return (
    <motion.div
        initial={{
            opacity:0,
            y:12
        }}

        animate={{
            opacity:1,
            y:0
        }}

        transition={{
            delay:0.08,
            duration:0.28,
            ease:"easeOut"
        }}

        className="flex flex-col"
    >
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
        />
      ))}
    </motion.div>
  );
}