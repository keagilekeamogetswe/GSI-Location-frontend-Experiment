interface UserInitInfo {
  name: string;
  email: string;
  gender: "male"|"female";
}
export const UserDataSet = (()=>{
  return {
    setDetails: ( { name, email, gender }:UserInitInfo) => {
      localStorage.setItem("userName", name);
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userGender", gender);
    }
})()