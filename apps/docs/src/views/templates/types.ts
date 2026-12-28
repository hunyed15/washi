export type TemplateGroup =
  | "marketing"
  | "gov"
  | "admin"
  | "saas"
  | "desktop"
  | "mobile"
  | "style";

export type TemplatePlatform = "web" | "pc" | "app" | "mini";

export interface TemplateMeta {
  id: string;
  atlasId: string;
  group: TemplateGroup;
  platforms: TemplatePlatform[];
  title: string;
  productName: string;
  atlasLabel: string;
  reference: string;
  description: string;
}

export const TEMPLATE_GROUP_LABELS: Record<TemplateGroup, string> = {
  marketing: "官网与文档",
  gov: "党政与政务",
  admin: "后台与中台",
  saas: "SaaS 与 CRM",
  desktop: "PC 桌面软件",
  mobile: "App 与 Mini App",
  style: "风格皮肤归档",
};

export const PLATFORM_LABELS: Record<TemplatePlatform, string> = {
  web: "Web",
  pc: "PC 桌面",
  app: "移动 App",
  mini: "Mini App",
};
