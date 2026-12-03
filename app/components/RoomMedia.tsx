"use client";
import Image from "next/image";
import { useState } from "react";

/** Galeria da acomodação: imagem principal + miniaturas clicáveis (troca a principal). */
export function RoomMedia({ images, alt, badge, brand }: { images: string[]; alt: string; badge?: number | null; brand: string }) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0];
  const thumbs = images.slice(0, 4);
  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden">
        <Image src={main} alt={alt} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-500 hover:scale-105" />
        {badge && badge > 0 ? (
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">Restam apenas {badge}</span>
        ) : null}
      </div>
      {thumbs.length > 1 && (
        <div className="flex gap-2 px-3 pt-3">
          {thumbs.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Foto ${i + 1} de ${alt}`}
              className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md transition hover:opacity-100"
              style={{ boxShadow: i === active ? `0 0 0 2px ${brand}` : "0 0 0 1px rgba(0,0,0,.1)", opacity: i === active ? 1 : 0.6 }}
            >
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
