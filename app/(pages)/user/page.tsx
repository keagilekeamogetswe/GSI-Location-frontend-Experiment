"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProfilePhotoProcessor from "../../components/photo-processor/profile-photo.processor";
import {
  UserDataSet,
  type UserInitInfo,
} from "../../context/user/user.dataset";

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
const errCls = "empty:hidden text-[13px] text-[#b3261e]";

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
    <main className="app-shell profile-shell">
      <div className="flex flex-1 flex-col">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col"
        >
          <div
            data-reveal
            className="screen-content flex flex-col"
          >
            <div className="mx-auto w-full max-w-[24rem]">
              <div className="mb-7">
                <h1 className="screen-title">Create your profile</h1>
                <p className="mt-2 text-[15px] text-slate-600">
                  Add your details to start saving locations.
                </p>
              </div>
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

              <div className="mt-7 grid gap-5">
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
                        <span className="flex h-[52px] cursor-pointer items-center justify-center rounded-xl border border-[#dbe0e5] bg-[#f6f7f9] text-base font-semibold text-[#12304a]/70 peer-checked:border-[#12304a] peer-checked:bg-[#eaf0f6] peer-checked:text-[#12304a] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#12304a]">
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

          <div
            data-reveal
            className="action-bar"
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
                className="primary-action w-full"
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
