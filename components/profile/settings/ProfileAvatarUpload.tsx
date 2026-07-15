"use client";

import Image from "next/image";

type Props = {
  username: string;
  previewUrl: string;
  setAvatar: (file: File | null) => void;
  setPreviewUrl: (url: string) => void;
};

export default function ProfileAvatarUpload({
  username,
  previewUrl,
  setAvatar,
  setPreviewUrl,
}: Props) {
  return (
    <div className="flex flex-col items-center gap-4">
      {previewUrl ? (
        <Image
          src={previewUrl}
          alt="Avatar"
          width={140}
          height={140}
          className="
            rounded-full
            object-cover
            border
          "
        />
      ) : (
        <div
          className="
            w-35
            h-35
            rounded-full
            border
            flex
            items-center
            justify-center
            text-4xl
            font-bold
          "
        >
          {username
            .charAt(0)
            .toUpperCase()}
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file =
            e.target.files?.[0];

          if (!file) return;

          setAvatar(file);

          setPreviewUrl(
            URL.createObjectURL(file)
          );
        }}
      />
    </div>
  );
}