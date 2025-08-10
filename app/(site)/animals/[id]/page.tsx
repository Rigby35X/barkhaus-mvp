// app/(site)/animals/[id]/page.tsx
import { headers } from "next/headers";
import { notFound } from "next/navigation";

type Dog = {
  id: number | string;
  name: string;
  litter_name?: string;
  species: string;
  age?: string;
  description?: string;
  image?: string | { url?: string };
  image_url?: string;
  images?: Array<string | { url?: string }>;
  photo?: { url?: string };
  breed?: string;
  gender?: string;
  weight?: string;
  vaccinated?: boolean;
  spayed_neutered?: boolean;
  status?: string;
  location?: string;
  medical_notes?: string;
  
  // Additional fields for the "Additional Info" section
  color?: string;
  size?: string;
  intake_date?: string;
  adoption_fee?: number | string;
  microchip?: boolean | string;
  house_trained?: boolean;
  energy_level?: string;
  good_with_kids?: boolean;
  good_with_dogs?: boolean;
  good_with_cats?: boolean;
  special_needs?: string;
  training_notes?: string;
  playgroup_notes?: string;
};

async function siteOriginFromHeaders() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${proto}://${host}`;
}

function xanoOriginFromEnv() {
  const base = process.env.XANO_GROUP_DOGS || "";
  try {
    return new URL(base).origin; // e.g. https://x8ki-letl-twmt.n7.xano.io
  } catch {
    return "";
  }
}

function resolveImageURL(pet: Dog, fallbackOrigin: string, xanoOrigin: string) {
  const firstArrayImage =
    Array.isArray(pet.images) && pet.images.length
      ? (typeof pet.images[0] === "string" ? pet.images[0] : (pet.images[0] as any)?.url)
      : undefined;

  let raw =
    (typeof pet.image === "string" ? pet.image : (pet.image as any)?.url) ||
    pet.image_url ||
    firstArrayImage ||
    pet.photo?.url;

  if (!raw || typeof raw !== "string") {
    return "/placeholder.svg?height=480&width=640&query=animal-image";
  }
  if (raw.startsWith("//")) raw = "https:" + raw;
  if (/^https?:\/\//i.test(raw)) return raw.replace(/^http:\/\//i, "https://");
  if (raw.startsWith("/")) return (xanoOrigin || fallbackOrigin) + raw;
  if (/^(_?file|uploads?|image:|assets?)/i.test(raw)) {
    const origin = xanoOrigin || fallbackOrigin;
    return `${origin}/${raw.replace(/^\/+/, "")}`;
  }
  return `${(xanoOrigin || fallbackOrigin).replace(/\/+$/, "")}/${raw.replace(/^\/+/, "")}`;
}

async function getAnimal(orgId: string, id: string): Promise<Dog | null> {
  const origin = await siteOriginFromHeaders();
  const url = `${origin}/api/orgs/${encodeURIComponent(orgId)}/animals/${encodeURIComponent(id)}`;
  
  try {
    const res = await fetch(url, { cache: "no-store" });

    if (res.status === 404) return null;
    if (!res.ok) {
      console.error("Animal detail API failed:", res.status, await res.text());
      return null;
    }

    // Check if the response is actually JSON
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('Response is not JSON:', contentType);
      const text = await res.text();
      console.error('Response body:', text);
      return null;
    }

    const data = await res.json();
    const animal = (data && (data as any).animal) ? (data as any).animal : data;
    return (animal ?? null) as Dog | null;
  } catch (error) {
    console.error('Error fetching animal:', error);
    return null;
  }
}

export default async function AnimalDetailPage({ params }: { params: { id: string } }) {
  const orgId = process.env.NEXT_PUBLIC_DEFAULT_ORG_ID ?? "1";
  const pet = await getAnimal(orgId, params.id);
  if (!pet) notFound();

  const siteOrigin = await siteOriginFromHeaders();
  const xanoOrigin = xanoOriginFromEnv();
  const heroImg = resolveImageURL(pet, siteOrigin, xanoOrigin);

  // Define the additional fields you want to display automatically
  const extraFields: Array<[label: string, key: keyof Dog]> = [
    ["Color", "color"],
    ["Size", "size"],
    ["Intake Date", "intake_date"],
    ["Adoption Fee", "adoption_fee"],
    ["Microchip", "microchip"],
    ["House Trained", "house_trained"],
    ["Energy Level", "energy_level"],
    ["Good with Kids", "good_with_kids"],
    ["Good with Dogs", "good_with_dogs"],
    ["Good with Cats", "good_with_cats"],
    ["Special Needs", "special_needs"],
    ["Training Notes", "training_notes"],
    ["Playgroup Notes", "playgroup_notes"],
  ];

  return (
    <main className="container mx-auto px-4 py-12">
      <div className="flex flex-col gap-8 md:flex-row">
        {/* Left: image + thumbs */}
        <div className="md:w-1/2">
          <img
            src={heroImg}
            alt={pet.name}
            className="w-full rounded-lg object-cover"
            loading="lazy"
          />
          {Array.isArray(pet.images) && pet.images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {pet.images.slice(0, 8).map((img, i) => {
                const normalized = resolveImageURL(
                  typeof img === "string" ? ({ image: img } as any) : ({ image: img } as any),
                  siteOrigin,
                  xanoOrigin
                );
                return (
                  <img
                    key={i}
                    src={normalized}
                    alt={`${pet.name} ${i + 1}`}
                    className="h-20 w-full rounded-md object-cover"
                    loading="lazy"
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Right: details */}
        <div className="md:w-1/2 space-y-6">
          <h1 className="text-4xl font-bold">{pet.name}</h1>

          <div className="text-lg text-muted-foreground">
            {pet.species}
            {pet.breed ? ` • ${pet.breed}` : ""}
            {pet.litter_name ? ` • ${pet.litter_name}` : ""}
            {pet.age ? ` • ${pet.age}` : ""}
            {pet.gender ? ` • ${pet.gender}` : ""}
            {pet.weight ? ` • ${pet.weight}` : ""}
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-lg border p-4 sm:grid-cols-2">
            <div><span className="font-medium">Location:</span> {pet.location ?? "—"}</div>
            <div><span className="font-medium">Status:</span> {pet.status ?? "—"}</div>
            <div><span className="font-medium">Vaccinated:</span> {pet.vaccinated ? "Yes" : "No"}</div>
            <div><span className="font-medium">Spayed/Neutered:</span> {pet.spayed_neutered ? "Yes" : "No"}</div>
          </div>

          {pet.description && (
            <section className="space-y-2">
              <h2 className="text-xl font-semibold">About {pet.name}</h2>
              <p className="whitespace-pre-line">{pet.description}</p>
            </section>
          )}

          {/* NEW: Additional Info Block - Auto-renders fields from Xano */}
          {extraFields.some(([_, k]) => pet[k] !== undefined && pet[k] !== null && pet[k] !== "") && (
            <section className="space-y-2">
              <h2 className="text-xl font-semibold">Additional Info</h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {extraFields.map(([label, key]) => {
                  const val = pet[key];
                  if (val === undefined || val === null || val === "") return null;
                  
                  // Smart formatting for different data types
                  const display = typeof val === "boolean" 
                    ? (val ? "Yes" : "No") 
                    : key === "intake_date" && typeof val === "string" 
                    ? new Date(val).toLocaleDateString() 
                    : key === "adoption_fee" && (typeof val === "number" || typeof val === "string")
                    ? `$${val}`
                    : String(val);

                  return (
                    <div key={String(key)} className="flex justify-between">
                      <span className="font-medium">{label}:</span>
                      <span>{display}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {pet.medical_notes && (
            <section className="space-y-2">
              <h2 className="text-xl font-semibold">Medical Notes</h2>
              <p className="whitespace-pre-line">{pet.medical_notes}</p>
            </section>
          )}

          <div>
            <a
              href={`/apply?animalId=${encodeURIComponent(String(pet.id))}`}
              className="inline-block rounded-md bg-primary px-6 py-3 text-white hover:bg-primary/90"
            >
              Apply to Adopt
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}