// PET PHOTO: pet rasmi yoki panja placeholder (kartochka, sahifa sarlavhasi va forma preview'ida).
import React from "react";
import PawPlaceholder from "../../components/pawPlaceholder";
import { serverApi } from "../../../lib/config";

interface PetPhotoProps {
  image?: string; //  backend yo'li (uploads/pets/...)
  src?: string; //    tayyor URL (masalan, tanlangan faylning preview'i)
  name: string;
  className?: string;
  decorative?: boolean; // yonida ism yozilgan bo'lsa — ekran o'quvchi uchun takrorlanmaydi
}

export default function PetPhoto({ image, src, name, className = "", decorative = false }: PetPhotoProps) {
  const url = src ?? (image ? `${serverApi}/${image}` : undefined);
  return (
    <span className={`pf-pet-photo ${className}`}>
      {url ? (
        <img src={url} alt={decorative ? "" : `Photo of ${name}`} />
      ) : (
        <PawPlaceholder rounded={0} label={decorative ? undefined : `${name} has no photo yet`} />
      )}
    </span>
  );
}
