import synthetic from "@/assets/oil-synthetic.jpg";
import heavyduty from "@/assets/oil-heavyduty.jpg";
import drum from "@/assets/oil-drum.jpg";
import mineral from "@/assets/oil-mineral.jpg";

export type Formulation = "Synthetic" | "Semi-Synthetic" | "Mineral";
export type Application = "Passenger" | "Heavy Duty" | "Industrial";

export interface Product {
  id: string;
  name: string;
  line: string;
  viscosity: string;
  formulation: Formulation;
  application: Application;
  description: string;
  sizes: string[];
  image: string;
}

export const VISCOSITIES = ["0W-20", "5W-30", "5W-40", "10W-30", "10W-40", "15W-40","15W-50","20W-40", "20W-50","75W-90","80W-90","85W-140","SAE 30","SAE 40","SAE 50"] as const;
export const FORMULATIONS: Formulation[] = ["Synthetic", "Semi-Synthetic",];
export const APPLICATIONS: Application[] = ["Passenger", "Heavy Duty", "Industrial"];

export const PRODUCTS: Product[] = [
];

export const SHOP = {
  name: "Laukik Enterprises",
  phone: "+91 9226471258",
  phoneHref: "tel:+919226471258",
  whatsapp: "https://wa.me/message/2RVPUKDLUUHNM1",
  email: "shitalluniya5@gmail.com",
  address: "shop 3/4 basement, amardeep complex, Laltaki, Sarjepura Rd, beside moolchand mill, Tarakpur, Ahilyanagar, Maharashtra 414001",
};
