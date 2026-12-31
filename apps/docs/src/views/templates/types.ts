export type TemplateGroup =
  | "auth"
  | "portal"
  | "middle"
  | "admin"
  | "commerce"
  | "saas"
  | "crm"
  | "marketing"
  | "agent-pc"
  | "app"
  | "mini";

export type TemplatePlatform = "web" | "pc" | "app" | "mini";

export type TemplatePalette = "default" | "gov-blue" | "washi";

export interface TemplateMeta {
  id: string;
  group: TemplateGroup;
  platforms: TemplatePlatform[];
  title: string;
  productName: string;
  scenario: string;
  description: string;
  defaultPalette?: TemplatePalette;
  components: string[];
  highlights: string[];
  sourceFile: string;
}

export const TEMPLATE_GROUP_ORDER: TemplateGroup[] = [
  "auth",
  "portal",
  "middle",
  "admin",
  "commerce",
  "saas",
  "crm",
  "marketing",
  "agent-pc",
  "app",
  "mini",
];

export const TEMPLATE_GROUP_LABELS: Record<TemplateGroup, string> = {
  auth: "认证与引导",
  portal: "总览与工作台",
  middle: "数据与云中台",
  admin: "后台与政务",
  commerce: "电商与 ERP",
  saas: "SaaS 协作",
  crm: "CRM 与客服",
  marketing: "官网与文档",
  "agent-pc": "AI 与桌面端",
  app: "移动 App",
  mini: "小程序",
};

export const PLATFORM_LABELS: Record<TemplatePlatform, string> = {
  web: "Web",
  pc: "PC 桌面",
  app: "移动 App",
  mini: "小程序",
};
