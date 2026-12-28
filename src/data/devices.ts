export type PhoneFamily =
  | "Flagship"
  | "Numbered"
  | "A-series"
  | "Pro"
  | "Fold"
  | "Flip"
  | "Nord"
  | "Pixel"
  | "Xperia"
  | "Edge"
  | "Other";

export type PhoneBrand = {
  id: string;
  name: string;
  models: PhoneModel[];
};

export type PhoneModel = {
  id: string;
  brandId: string;
  name: string;
  family: PhoneFamily;
  aliases: string[];
  slug: string;
  status: "active" | "discontinued";
  sourceUrl?: string;
};

const makeBrand = (
  id: string,
  name: string,
  models: Array<[string, PhoneFamily, ...(string[] | "active" | "discontinued")[]]>,
): PhoneBrand => ({
  id,
  name,
  models: models.map(([modelName, family, ...options]) => {
    const aliases = options.find((option): option is string[] => Array.isArray(option)) ?? [];
    const status = options.find((option): option is "active" | "discontinued" => option === "active" || option === "discontinued") ?? "active";
    return {
      id: `${id}-${modelName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`,
      brandId: id,
      name: modelName,
      family,
      aliases,
      slug: modelName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      status,
    };
  }),
});

export const phoneBrands: PhoneBrand[] = [
  makeBrand("apple", "Apple", [["iPhone 15", "Pro"], ["iPhone 15 Plus", "Pro"], ["iPhone 15 Pro", "Pro"], ["iPhone 15 Pro Max", "Pro"], ["iPhone 14", "Numbered"], ["iPhone 14 Plus", "Numbered"], ["iPhone 14 Pro", "Pro"], ["iPhone 14 Pro Max", "Pro"], ["iPhone 13", "Numbered"], ["iPhone 13 mini", "Other"], ["iPhone SE (3rd generation)", "Other"]]),
  makeBrand("samsung", "Samsung", [["Galaxy S24", "Flagship"], ["Galaxy S24+", "Flagship"], ["Galaxy S24 Ultra", "Flagship"], ["Galaxy S23", "Flagship", ["S23"]], ["Galaxy A55 5G", "A-series"], ["Galaxy Z Fold5", "Fold"], ["Galaxy Z Flip5", "Flip"], ["Galaxy XCover7", "Other"]]),
  makeBrand("google", "Google", [["Pixel 8", "Pixel"], ["Pixel 8 Pro", "Pro"], ["Pixel 8a", "Pixel"], ["Pixel Fold", "Fold"]]),
  makeBrand("xiaomi", "Xiaomi", [["Xiaomi 13", "Numbered"], ["Xiaomi 13T", "Numbered"], ["Xiaomi 14", "Numbered"]]),
  makeBrand("redmi", "Redmi", [["Redmi Note 13", "Numbered"], ["Redmi Note 13 Pro", "Pro"]]),
  makeBrand("poco", "POCO", [["POCO F6", "Numbered"], ["POCO X6", "Numbered"]]),
  makeBrand("oneplus", "OnePlus", [["OnePlus 12", "Numbered"], ["OnePlus 12R", "Numbered"], ["OnePlus Nord 3", "Nord"], ["OnePlus Open", "Fold"]]),
  makeBrand("nothing", "Nothing", [["Nothing Phone (2)", "Other"], ["Nothing Phone (2a)", "Other"]]),
  makeBrand("cmf", "CMF", [["CMF Phone 1", "Other"]]),
  makeBrand("sony", "Sony", [["Xperia 1 V", "Xperia"], ["Xperia 5 V", "Xperia"], ["Xperia 10 V", "Xperia"]]),
  makeBrand("motorola", "Motorola", [["motorola edge 50", "Edge"], ["motorola razr 50", "Flip"], ["Moto G84", "Other"]]),
  makeBrand("huawei", "Huawei", [["Huawei P60", "Pro"], ["Huawei Pura 70", "Pro"]]),
  makeBrand("honor", "HONOR", [["HONOR 200", "Pro"], ["HONOR Magic6 Pro", "Pro"]]),
  makeBrand("nokia", "Nokia", [["Nokia G42", "Other"], ["Nokia XR21", "Other"]]),
  makeBrand("hmd", "HMD", [["HMD Crest", "Other"], ["HMD Pulse", "Other"]]),
  makeBrand("oppo", "OPPO", [["OPPO Reno12", "Other"], ["OPPO Find N3", "Fold"]]),
  makeBrand("realme", "realme", [["realme 12 Pro+", "Pro"], ["realme GT 6", "Flagship"]]),
  makeBrand("vivo", "vivo", [["vivo V30", "Other"], ["vivo X100", "Flagship"]]),
  makeBrand("asus", "ASUS", [["ROG Phone 8", "Flagship"], ["Zenfone 11 Ultra", "Flagship"]]),
  makeBrand("fairphone", "Fairphone", [["Fairphone 5", "Other"], ["Fairphone 4", "Other", [], "discontinued"]]),
  makeBrand("doro", "Doro", [["Doro 8100", "Other"], ["Doro Leva L20", "Other"]]),
  makeBrand("tcl", "TCL", [["TCL 50 5G", "Other"], ["TCL 505", "Other"]]),
  makeBrand("zte", "ZTE", [["ZTE Blade V50", "Other"]]),
  makeBrand("nubia", "nubia", [["nubia Z60 Ultra", "Flagship"]]),
  makeBrand("redmagic", "RedMagic", [["RedMagic 9 Pro", "Flagship"]]),
  makeBrand("cat", "CAT", [["CAT S75", "Other"], ["CAT S62 Pro", "Other"]]),
  makeBrand("lenovo", "Lenovo", [["Lenovo Legion Phone Duel", "Flagship", [], "discontinued"]]),
  makeBrand("lg", "LG", [["LG V60 ThinQ", "Flagship", [], "discontinued"]]),
  makeBrand("htc", "HTC", [["HTC U23 pro", "Pro"]]),
  makeBrand("blackberry", "BlackBerry", [["BlackBerry KEY2", "Other", [], "discontinued"]]),
  makeBrand("microsoft", "Microsoft Lumia", [["Lumia 950", "Other", [], "discontinued"], ["Lumia 950 XL", "Other", [], "discontinued"]]),
  makeBrand("alcatel", "Alcatel", [["Alcatel 1S", "Other"]]),
  makeBrand("meizu", "Meizu", [["Meizu 20", "Other"]]),
  makeBrand("infinix", "Infinix", [["Infinix NOTE 40", "Other"]]),
  makeBrand("tecno", "TECNO", [["TECNO CAMON 30", "Other"]]),
  makeBrand("ulefone", "Ulefone", [["Ulefone Armor 24", "Other"]]),
  makeBrand("blackview", "Blackview", [["Blackview BV9300", "Other"]]),
  makeBrand("oukitel", "OUKITEL", [["OUKITEL WP30 Pro", "Other"]]),
  makeBrand("doogee", "Doogee", [["Doogee V30", "Other"]]),
  makeBrand("cubot", "Cubot", [["Cubot KingKong 9", "Other"]]),
  makeBrand("crosscall", "Crosscall", [["Crosscall Stellar-X5", "Other"]]),
  makeBrand("agm", "AGM", [["AGM Glory G1S", "Other"]]),
  makeBrand("sharp", "Sharp", [["Sharp AQUOS R9", "Other"]]),
];

export const curatedBrandCount = phoneBrands.length;
export const curatedModelCount = phoneBrands.reduce((count, brand) => count + brand.models.length, 0);
