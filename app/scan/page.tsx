"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Coins,
  ImagePlus,
  Loader2,
  LocateFixed,
  MapPin,
  ScanSearch,
  ShieldAlert,
  UploadCloud,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/lib/data";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { ScanResult } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/LanguageProvider";

type ScanResponse =
  | { ok: true; result: ScanResult }
  | { ok: false; error: string };

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

const labelClass = "block text-sm font-semibold text-neutral-900";
const fieldClass =
  "mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-900 shadow-sm outline-none transition placeholder:text-neutral-400 focus:border-gold focus:ring-2 focus:ring-gold/40 disabled:cursor-not-allowed disabled:opacity-60";

function severityClasses(severity: string): string {
  switch (severity.trim().toLowerCase()) {
    case "critical":
      return "border-red-200 bg-red-100 text-red-800 hover:bg-red-100";
    case "high":
      return "border-orange-200 bg-orange-100 text-orange-800 hover:bg-orange-100";
    case "medium":
      return "border-gold/40 bg-gold/15 text-neutral-900 hover:bg-gold/15";
    case "low":
      return "border-emerald-200 bg-emerald-100 text-emerald-800 hover:bg-emerald-100";
    default:
      return "border-neutral-200 bg-neutral-100 text-neutral-800 hover:bg-neutral-100";
  }
}

/** Parse an optional coordinate input; returns null when blank, NaN when invalid. */
function parseCoordinate(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return Number(trimmed);
}

export default function ScanPage() {
  const { lang, t } = useLanguage();
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);

  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Revoke the object URL whenever the preview changes or the page unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (result) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  function handlePhotoChange(file: File | null) {
    setError(null);
    if (!file) {
      setPhoto(null);
      setPreviewUrl(null);
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError(t("Please choose an image file (JPG, PNG, WebP, …)."));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError(t("That image is larger than 10 MB. Please choose a smaller photo."));
      return;
    }
    setPhoto(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearPhoto() {
    handlePhotoChange(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

  function handleUseMyLocation() {
    setError(null);
    if (!("geolocation" in navigator)) {
      setError(t("Geolocation is not supported by this browser."));
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setIsLocating(false);
      },
      () => {
        setError(
          t("We couldn't get your location. You can type the coordinates manually, or leave them blank.")
        );
        setIsLocating(false);
      },
      { timeout: 10000 }
    );
  }

  /** Returns an error message when the form is invalid, otherwise null. */
  function validateForm(): string | null {
    if (!photo && !description.trim()) {
      return t("Add a photo, a description, or both so the AI has something to analyse.");
    }
    if (!country.trim() || !city.trim()) {
      return t("Please add the country and city where the problem is.");
    }
    const lat = parseCoordinate(latitude);
    const lng = parseCoordinate(longitude);
    if ((lat === null) !== (lng === null)) {
      return t("Latitude and longitude must be provided together, or both left blank.");
    }
    if (lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) {
      return t("Latitude must be a number between -90 and 90.");
    }
    if (lng !== null && (Number.isNaN(lng) || lng < -180 || lng > 180)) {
      return t("Longitude must be a number between -180 and 180.");
    }
    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsScanning(true);
    setError(null);
    setResult(null);
    setPublishError(null);
    setPublishedId(null);

    const formData = new FormData();
    if (photo) formData.append("image", photo);
    formData.append("description", description.trim());
    if (category) formData.append("category", category);
    formData.append("country", country.trim());
    formData.append("city", city.trim());
    formData.append("language", lang);
    const lat = parseCoordinate(latitude);
    const lng = parseCoordinate(longitude);
    if (lat !== null && lng !== null) {
      formData.append("latitude", String(lat));
      formData.append("longitude", String(lng));
    }

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        body: formData,
      });

      let data: ScanResponse | null = null;
      try {
        data = (await response.json()) as ScanResponse;
      } catch {
        data = null;
      }

      if (!data) {
        setError(
          t("The scanner returned an unexpected response (HTTP {status}). Please try again.", { status: response.status })
        );
        return;
      }
      if (!data.ok) {
        setError(data.error || t("The scan failed. Please try again."));
        return;
      }
      setResult(data.result);
    } catch {
      setError(
        t("We couldn't reach the scanner. Check your connection and try again.")
      );
    } finally {
      setIsScanning(false);
    }
  }

  async function handlePublish() {
    if (!result) return;
    setPublishError(null);

    if (!isSupabaseConfigured || !supabase) {
      setPublishError(
        "Publishing isn't available yet: Supabase is not configured for this site (missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY). Your diagnosis above is still yours to keep — try again once the site is connected."
      );
      return;
    }

    setIsPublishing(true);
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setPublishError(
          t("You need to sign in before publishing a problem to the community. Please sign in, then press “Publish problem” again — your scan result will stay on this page.")
        );
        return;
      }

      const lat = parseCoordinate(latitude);
      const lng = parseCoordinate(longitude);

      // Upload the photo to Supabase Storage (bucket: problem-images).
      let imageUrl: string | null = null;
      if (photo) {
        const ext = photo.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("problem-images")
          .upload(path, photo, { contentType: photo.type, upsert: false });
        if (uploadError) {
          setPublishError(
            t('Photo upload failed: {message}. Check that the "problem-images" storage bucket exists (see supabase/schema.sql), then try again.', { message: uploadError.message })
          );
          return;
        }
        imageUrl = supabase.storage.from("problem-images").getPublicUrl(path).data.publicUrl;
      }

      const { data, error: insertError } = await supabase
        .from("problems")
        .insert({
          user_id: user.id,
          title: result.title?.trim() || t("Community problem"),
          description: description.trim() || result.diagnosis,
          category: result.category || category || "Other",
          image_url: imageUrl,
          latitude: lat,
          longitude: lng,
          country: country.trim(),
          city: city.trim(),
          status: "open",
          // ai_diagnosis is a text column: store a readable summary of the
          // structured result (severity, steps, cost, safety warnings).
          ai_diagnosis: [
            `${t("Severity")}: ${t(result.severity)}. ${result.diagnosis}`,
            result.steps.length > 0
              ? `${t("Recommended steps")}: ${result.steps
                  .map((step, index) => `${index + 1}. ${step}`)
                  .join(" ")}`
              : null,
            result.estimated_cost
              ? `${t("Estimated cost:")} ${result.estimated_cost}.`
              : null,
            result.safety_warnings.length > 0
              ? `${t("Safety warnings")}: ${result.safety_warnings.join(" ")}`
              : null,
          ]
            .filter(Boolean)
            .join("\n\n"),
        })
        .select("id")
        .single();

      if (insertError) {
        setPublishError(
          t("Publishing failed: {message}. Please try again.", { message: insertError.message })
        );
        return;
      }

      setPublishedId(data?.id ? String(data.id) : "");
    } catch {
      setPublishError(
        t("Something went wrong while publishing. Check your connection and try again.")
      );
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <main className="bg-neutral-50 text-neutral-900">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* ---------- Heading ---------- */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold shadow-lg shadow-gold/30">
            <ScanSearch className="h-7 w-7 text-neutral-950" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t("AI Problem Scanner")}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-neutral-600">
            {t("Upload a photo of a problem in your community and describe what you see. Shonali's AI will diagnose it, rate its severity, and outline how to fix it.")}
          </p>
        </div>

        {/* ---------- Form ---------- */}
        <Card className="mt-10 border-neutral-200 shadow-sm">
          <CardHeader>
            <CardTitle>{t("Describe the problem")}</CardTitle>
            <CardDescription>
              {t("A photo, a description, or both — plus where it is.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Photo upload */}
              <div>
                <span className={labelClass} id="photo-label">
                  {t("Photo")}
                </span>
                <input
                  ref={fileInputRef}
                  id="photo"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  aria-labelledby="photo-label"
                  disabled={isScanning}
                  onChange={(event) =>
                    handlePhotoChange(event.target.files?.[0] ?? null)
                  }
                />
                {/* Camera capture: capture="environment" opens the phone's
                    rear camera directly on mobile browsers. */}
                <input
                  ref={cameraInputRef}
                  id="photo-camera"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  aria-labelledby="photo-label"
                  disabled={isScanning}
                  onChange={(event) =>
                    handlePhotoChange(event.target.files?.[0] ?? null)
                  }
                />
                {previewUrl ? (
                  <div className="relative mt-1.5 overflow-hidden rounded-xl border border-neutral-200">
                    {/* Local object-URL preview; next/image cannot optimise blob URLs. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt={t("Preview of the problem you uploaded")}
                      className="max-h-80 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={clearPhoto}
                      disabled={isScanning}
                      aria-label={t("Remove photo")}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-neutral-950/70 text-white transition hover:bg-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                    {photo && (
                      <p className="absolute bottom-3 left-3 max-w-[80%] truncate rounded-md bg-neutral-950/70 px-2.5 py-1 text-xs font-medium text-white">
                        {photo.name}
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      handlePhotoChange(event.dataTransfer.files?.[0] ?? null);
                    }}
                    className="mt-1.5 flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-neutral-300 bg-white px-4 py-8 text-center transition hover:border-gold hover:bg-gold/5"
                  >
                    <UploadCloud
                      className="h-10 w-10 text-gold"
                      aria-hidden="true"
                    />
                    <span className="font-semibold">
                      {t("Tap to upload a photo, or drag one here")}
                    </span>
                    <div className="flex w-full flex-col gap-2 sm:flex-row">
                      <button
                        type="button"
                        disabled={isScanning}
                        onClick={() => cameraInputRef.current?.click()}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-3 font-semibold text-neutral-950 transition hover:bg-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Camera className="h-5 w-5" aria-hidden="true" />
                        {t("Take a photo with camera")}
                      </button>
                      <button
                        type="button"
                        disabled={isScanning}
                        onClick={() => fileInputRef.current?.click()}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-3 font-semibold text-neutral-900 transition hover:border-gold hover:bg-gold/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <ImagePlus className="h-5 w-5" aria-hidden="true" />
                        {t("Choose photo from gallery")}
                      </button>
                    </div>
                    <span className="text-sm text-neutral-500">
                      {t("JPG, PNG or WebP, up to 10 MB")}
                    </span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className={labelClass}>
                  {t("Description")}
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  disabled={isScanning}
                  rows={4}
                  placeholder={t("e.g. A large pothole in the middle of the road near the market entrance. Water collects in it after rain and rickshaws keep getting stuck.")}
                  className={`${fieldClass} resize-y`}
                />
                <p className="mt-1.5 text-sm text-neutral-500">
                  {t("The more detail you give, the better the diagnosis.")}
                </p>
              </div>

              {/* Category */}
              <div>
                <label htmlFor="category" className={labelClass}>
                  {t("Category")}
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  disabled={isScanning}
                  className={fieldClass}
                >
                  <option value="">{t("Let the AI decide")}</option>
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {t(item)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Country / city */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="country" className={labelClass}>
                    {t("Country")}
                  </label>
                  <Input
                    id="country"
                    value={country}
                    onChange={(event) => setCountry(event.target.value)}
                    disabled={isScanning}
                    placeholder={t("e.g. Bangladesh")}
                    autoComplete="country-name"
                    className="mt-1.5 focus-visible:ring-gold/50"
                  />
                </div>
                <div>
                  <label htmlFor="city" className={labelClass}>
                    {t("City")}
                  </label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    disabled={isScanning}
                    placeholder={t("e.g. Sylhet")}
                    autoComplete="address-level2"
                    className="mt-1.5 focus-visible:ring-gold/50"
                  />
                </div>
              </div>

              {/* Coordinates */}
              <fieldset>
                <legend className={labelClass}>
                  {t("Location coordinates")}{" "}
                  <span className="font-normal text-neutral-500">{t("(optional)")}</span>
                </legend>
                <div className="mt-1.5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="latitude" className="sr-only">
                      {t("Latitude")}
                    </label>
                    <Input
                      id="latitude"
                      value={latitude}
                      onChange={(event) => setLatitude(event.target.value)}
                      disabled={isScanning}
                      inputMode="decimal"
                      placeholder={t("Latitude, e.g. 24.9045")}
                      className="focus-visible:ring-gold/50"
                    />
                  </div>
                  <div>
                    <label htmlFor="longitude" className="sr-only">
                      {t("Longitude")}
                    </label>
                    <Input
                      id="longitude"
                      value={longitude}
                      onChange={(event) => setLongitude(event.target.value)}
                      disabled={isScanning}
                      inputMode="decimal"
                      placeholder={t("Longitude, e.g. 91.8611")}
                      className="focus-visible:ring-gold/50"
                    />
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleUseMyLocation}
                    disabled={isScanning || isLocating}
                    className="border-gold/60 hover:bg-gold/10"
                  >
                    {isLocating ? (
                      <Loader2
                        className="mr-2 h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <LocateFixed className="mr-2 h-4 w-4" aria-hidden="true" />
                    )}
                    {t("Use my location")}
                  </Button>
                  <p className="flex items-center gap-1.5 text-sm text-neutral-500">
                    <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                    {t("Coordinates put your problem on the community map.")}
                  </p>
                </div>
              </fieldset>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800"
                >
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium leading-relaxed">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={isScanning}
                className="w-full bg-gold text-base font-semibold text-neutral-950 hover:bg-gold/90"
              >
                {isScanning ? (
                  <>
                    <Loader2
                      className="mr-2 h-5 w-5 animate-spin"
                      aria-hidden="true"
                    />
                    {t("Analysing your problem…")}
                  </>
                ) : (
                  <>
                    <ImagePlus className="mr-2 h-5 w-5" aria-hidden="true" />
                    {t("Scan with AI")}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* ---------- Result ---------- */}
        {result && (
          <div ref={resultRef} className="scroll-mt-6">
            <Card className="mt-8 border-gold/50 shadow-lg shadow-gold/10">
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-gold/40 bg-gold/15 text-neutral-900 hover:bg-gold/15">
                    {t(result.category)}
                  </Badge>
                  <Badge className={severityClasses(result.severity)}>
                    {t("{severity} severity", { severity: t(result.severity) })}
                  </Badge>
                  {(city || country) && (
                    <span className="flex items-center gap-1 text-sm text-neutral-500">
                      <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                      {[city.trim(), country.trim()].filter(Boolean).join(", ")}
                    </span>
                  )}
                </div>
                <CardTitle className="pt-1 text-2xl leading-snug">
                  {result.title}
                </CardTitle>
                <CardDescription className="text-base leading-relaxed text-neutral-700">
                  {result.diagnosis}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {result.steps.length > 0 && (
                  <div>
                    <h2 className="text-base font-bold">{t("Recommended steps")}</h2>
                    <ol className="mt-3 space-y-3">
                      {result.steps.map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-neutral-950">
                            {index + 1}
                          </span>
                          <span className="leading-relaxed text-neutral-700">
                            {step}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {result.estimated_cost && (
                  <div className="flex items-center gap-3 rounded-xl bg-gold/10 px-4 py-3">
                    <Coins className="h-6 w-6 shrink-0 text-gold" aria-hidden="true" />
                    <p className="text-neutral-800">
                      <span className="font-bold">{t("Estimated cost:")} </span>
                      {result.estimated_cost}
                    </p>
                  </div>
                )}

                {result.safety_warnings.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                    <h2 className="flex items-center gap-2 font-bold text-amber-900">
                      <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                      {t("Safety warnings")}
                    </h2>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-900">
                      {result.safety_warnings.map((warning, index) => (
                        <li key={index} className="leading-relaxed">
                          {warning}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Publish */}
                <div className="border-t border-neutral-200 pt-6">
                  {publishedId !== null ? (
                    <div
                      role="status"
                      className="flex flex-col items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-900 sm:flex-row sm:items-center"
                    >
                      <CheckCircle2
                        className="h-6 w-6 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <div className="flex-1">
                        <p className="font-bold">{t("Problem published!")}</p>
                        <p className="text-sm">
                          {parseCoordinate(latitude) !== null
                            ? t("It is now visible to your community on the map and in the problems list.")
                            : t("It is now visible to your community in the problems list.")}
                        </p>
                      </div>
                      {publishedId ? (
                        <Link
                          href={`/problems/${publishedId}`}
                          className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                        >
                          {t("View problem")}
                        </Link>
                      ) : (
                        <Link
                          href="/problems"
                          className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                        >
                          {t("View problems")}
                        </Link>
                      )}
                    </div>
                  ) : (
                    <>
                      <Button
                        type="button"
                        size="lg"
                        onClick={handlePublish}
                        disabled={isPublishing}
                        className="w-full bg-neutral-950 text-base font-semibold text-white hover:bg-neutral-800 sm:w-auto"
                      >
                        {isPublishing ? (
                          <>
                            <Loader2
                              className="mr-2 h-5 w-5 animate-spin"
                              aria-hidden="true"
                            />
                            {t("Publishing…")}
                          </>
                        ) : (
                          <>
                            <MapPin className="mr-2 h-5 w-5" aria-hidden="true" />
                            {t("Publish problem")}
                          </>
                        )}
                      </Button>
                      <p className="mt-3 text-sm text-neutral-500">
                        {t("Publishing shares this problem with your community so neighbours can upvote it and offer solutions. You need to be signed in.")}
                      </p>
                      {publishError && (
                        <div
                          role="alert"
                          className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900"
                        >
                          <AlertTriangle
                            className="mt-0.5 h-5 w-5 shrink-0"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-medium leading-relaxed">
                            {publishError}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
