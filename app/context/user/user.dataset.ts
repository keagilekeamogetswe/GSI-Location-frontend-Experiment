export interface UserInitInfo {
  name: string;
  email: string;
  gender: "male" | "female";
  imageURI: string;
}

const isBrowser = () => typeof window !== "undefined";
const read = (key: string) => (isBrowser() ? localStorage.getItem(key) : null);

export const UserDataSet = (() => {
  return {
    setDetails: ({ name, email, gender, imageURI }: UserInitInfo) => {
      localStorage.setItem("userName", name);
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userGender", gender);
      localStorage.setItem("userImageURI", imageURI);
      window.dispatchEvent(new Event("user-data-change"));
    },
    userSetupComplete: () => {
      if (!isBrowser()) return false;
      return (
        localStorage.getItem("userName") !== null &&
        localStorage.getItem("userEmail") !== null &&
        localStorage.getItem("userGender") !== null &&
        localStorage.getItem("userImageURI") !== null
      );
    },
    getEmail: () => read("userEmail"),
    getName: () => read("userName"),
    getGender: () => read("userGender"),
    getImageURI: () => read("userImageURI"),
  };
})();
