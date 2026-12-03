"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import ProfilePhotoProcessor from "../../components/photo-processor/profile-photo.processor";
import {
  UserDataSet,
  type UserInitInfo,
} from "../../context/user/user.dataset";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
});
const body = Instrument_Sans({ subsets: ["latin"] });

const GENDERS: { value: UserInitInfo["gender"]; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];
// Palette: ink #12304a · white · field #f6f7f9 · line #dbe0e5 · error #b3261e
const inputCls =
  "h-[52px] w-full rounded-xl border border-[#dbe0e5] bg-[#f6f7f9] px-4 text-base text-[#12304a] " +
  "placeholder:text-[#12304a]/40 " +
  "focus-visible:border-[#12304a] focus-visible:bg-white focus-visible:outline-none " +
  "aria-[invalid=true]:border-[#b3261e]";
const errCls = "min-h-4 text-[13px] text-[#b3261e]";

type Errors = {
  photo?: string;
  name?: string;
  email?: string;
  gender?: string;
  form?: string;
};

export default function UserInitPage() {
  const router = useRouter();

  const [imageURI, setImageURI] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<UserInitInfo["gender"] | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const name = fullName.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();
    const next: Errors = {
      photo: imageURI ? undefined : "Add a profile photo to continue.",
      name:
        name.split(" ").length < 2
          ? "Enter your first and last name."
          : undefined,
      email: /^\S+@\S+\.\S+$/.test(cleanEmail)
        ? undefined
        : "Enter a valid email address.",
      gender: gender ? undefined : "Select your gender.",
    };
    setErrors(next);
    if (!imageURI || !gender || next.name || next.email) return;

    setSubmitting(true);
    try {
      UserDataSet.setDetails({ name, email: cleanEmail, gender, imageURI });
    } catch {
      setSubmitting(false);
      return setErrors({
        form: "We couldn’t save your profile on this device. Check your browser storage and try again.",
      });
    }

    router.push("/");
  }

  return (
    <main
      className={`${body.className} min-h-[100dvh] bg-[#f6f7f9] text-[#12304a] md:flex md:items-center md:justify-center md:p-6`}
    >
      {/* Full-bleed on mobile, a centred app column on desktop */}
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-clip bg-white md:min-h-[min(820px,calc(100dvh-3rem))] md:rounded-[2rem] md:border md:border-[#12304a]/10 md:shadow-[0_20px_60px_-30px_rgba(18,48,74,0.35)]">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col"
        >
          {/* One centred block: avatar, headline and fields share the same width */}
          <div
            data-reveal
            className="flex flex-1 flex-col justify-center px-6 pb-4 pt-[max(1.5rem,env(safe-area-inset-top))]"
          >
            <div className="mx-auto w-full max-w-[24rem]">
              <ProfilePhotoProcessor
                value={imageURI}
                mode="setup"
                onChange={(value) => {
                  setImageURI(value);
                  setErrors((current) => ({ ...current, photo: undefined }));
                }}
                onError={(message) =>
                  setErrors((current) => ({ ...current, photo: message }))
                }
              />
              <div aria-live="polite">
                {errors.photo && (
                  <p className="mt-1 text-center text-[13px] text-[#b3261e]">
                    {errors.photo}
                  </p>
                )}
              </div>

              {/* headline */}
              <div className="mt-5 text-center">
                <h1
                  className={`${display.className} text-[clamp(1.6rem,3.6dvh,1.9rem)] font-bold leading-[1.1] tracking-[-0.02em] [text-wrap:balance]`}
                >
                  Add your favourite sports, tour routes and location radiuses.
                </h1>
                <p className="mx-auto mt-3 max-w-[20rem] text-base leading-normal text-[#12304a]/65 [text-wrap:balance]">
                  Start with your details. You’ll set up your map next.
                </p>
              </div>

              {/* fields */}
              <div className="mt-6 grid gap-1">
                <div className="grid gap-1.5">
                  <label htmlFor="fullName" className="text-sm font-semibold">
                    First and last name
                  </label>
                  <input
                    id="fullName"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "nameErr" : undefined}
                    placeholder="Amara Nkosi"
                    className={inputCls}
                  />
                  <p id="nameErr" aria-live="polite" className={errCls}>
                    {errors.name}
                  </p>
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="email" className="text-sm font-semibold">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "emailErr" : undefined}
                    placeholder="amara@example.com"
                    className={inputCls}
                  />
                  <p id="emailErr" aria-live="polite" className={errCls}>
                    {errors.email}
                  </p>
                </div>

                <div className="grid gap-1.5">
                  <span id="genderLabel" className="text-sm font-semibold">
                    Gender
                  </span>
                  <div
                    role="radiogroup"
                    aria-labelledby="genderLabel"
                    aria-describedby={errors.gender ? "genderErr" : undefined}
                    className="grid grid-cols-2 gap-2"
                  >
                    {GENDERS.map(({ value, label }) => (
                      <label key={value} className="relative block">
                        <input
                          type="radio"
                          name="gender"
                          value={value}
                          checked={gender === value}
                          onChange={() => setGender(value)}
                          className="peer sr-only"
                        />
                        <span className="flex h-[52px] cursor-pointer items-center justify-center rounded-xl border border-[#dbe0e5] bg-[#f6f7f9] text-base font-semibold text-[#12304a]/70 peer-checked:border-[#12304a] peer-checked:bg-[#12304a] peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#12304a]">
                          {label}
                        </span>
                      </label>
                    ))}
                  </div>
                  <p id="genderErr" aria-live="polite" className={errCls}>
                    {errors.gender}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* action bar pinned to the bottom, same width as the fields */}
          <div
            data-reveal
            className="sticky bottom-0 bg-white px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3"
          >
            <div className="mx-auto w-full max-w-[24rem]">
              {errors.form && (
                <p
                  role="alert"
                  className="mb-2 text-center text-[13px] text-[#b3261e]"
                >
                  {errors.form}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="block h-[52px] w-full cursor-pointer rounded-full bg-[#12304a] text-base font-semibold text-white enabled:hover:bg-[#1d4a70] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#12304a] disabled:cursor-progress disabled:opacity-70"
              >
                {submitting ? "Creating profile…" : "Create my profile"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
