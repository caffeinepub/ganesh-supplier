export interface CompanySettings {
  companyName: string;
  companyAddress: string;
  contactNo: string;
  whatsappNo: string;
  gstNo: string;
  bankName: string;
  bankAccountNo: string;
  bankIfscCode: string;
  upiCode: string;
  qrCodeDataUrl: string;
}

const STORAGE_KEY = "ganesh_company_settings";

const defaults: CompanySettings = {
  companyName: "Ganesh Supplier",
  companyAddress: "",
  contactNo: "",
  whatsappNo: "",
  gstNo: "",
  bankName: "",
  bankAccountNo: "",
  bankIfscCode: "",
  upiCode: "",
  qrCodeDataUrl: "",
};

export function loadCompanySettings(): CompanySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return { ...defaults };
  }
}

export function saveCompanySettings(s: CompanySettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}
