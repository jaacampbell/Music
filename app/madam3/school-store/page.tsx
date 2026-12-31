import type { Metadata } from "next";
import ClassroomShop from "../ClassroomShop";
export const metadata:Metadata={title:"MADAM3 School Store | Freshman Year",description:"Step inside the MADAM3 Freshman Year classroom and preview the school-store collection."};
export default function SchoolStorePage():React.JSX.Element{return <ClassroomShop view="school-store"/>;}
