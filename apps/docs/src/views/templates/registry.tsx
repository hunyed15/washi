import type { ReactNode } from "react";
import { GovAffairsWorkbenchView, RbacIamConsoleView } from "./AdminGovTemplates";
import { AgentDesktopStudioView, DesktopDbStudioView } from "./AgentDesktopTemplates";
import {
  AuthEnterpriseSsoView,
  ExecutiveOverviewView,
  PersonalWorkspaceView,
  WorkspaceOnboardingView,
} from "./AuthPortalTemplates";
import { CommerceSkuManagerView, ErpOrderFulfillmentView } from "./CommerceErpTemplates";
import { CrmRevenuePipelineView, CrmSupportDeskView } from "./CrmTemplates";
import { AiKnowledgeStudioView, EnterpriseFormWizardView } from "./EnterpriseFormAiTemplates";
import { DevDocsPlaygroundView, ProductLandingView } from "./MarketingDocsTemplates";
import { CloudOpsHubView, DataOpsStudioView } from "./MiddlePlatformTemplates";
import {
  MiniCommerceShopView,
  MiniRetailOrderView,
  MiniServiceBookingView,
} from "./MiniAppTemplates";
import {
  AppFintechAssistantView,
  AppMobileOfficeView,
  AppTeamMessengerView,
} from "./MobileAppTemplates";
import { SaasBillingSettingsView, SaasIssueTrackerView } from "./SaasTemplates";
import { ATLAS_TEMPLATES, FLAGSHIP_TEMPLATES } from "./meta";

export { ATLAS_TEMPLATES, FLAGSHIP_TEMPLATES };

export function renderTemplateScene(
  id: string,
  options?: { isThumb?: boolean }
): ReactNode {
  const isThumb = Boolean(options?.isThumb);

  switch (id) {
    // 1. 认证与引导
    case "auth-enterprise-sso":
      return <AuthEnterpriseSsoView isThumb={isThumb} />;
    case "workspace-onboarding":
      return <WorkspaceOnboardingView isThumb={isThumb} />;
    // 2. 总览与工作台
    case "executive-overview":
      return <ExecutiveOverviewView isThumb={isThumb} />;
    case "personal-workspace":
      return <PersonalWorkspaceView isThumb={isThumb} />;
    // 3. 数据与云中台
    case "dataops-studio":
      return <DataOpsStudioView isThumb={isThumb} />;
    case "cloud-ops-hub":
      return <CloudOpsHubView isThumb={isThumb} />;
    // 4. 后台与政务
    case "rbac-iam-console":
      return <RbacIamConsoleView isThumb={isThumb} />;
    case "gov-affairs-workbench":
      return <GovAffairsWorkbenchView isThumb={isThumb} />;
    case "enterprise-form-wizard":
      return <EnterpriseFormWizardView isThumb={isThumb} />;
    // 5. 电商与 ERP
    case "erp-order-fulfillment":
      return <ErpOrderFulfillmentView isThumb={isThumb} />;
    case "commerce-sku-manager":
      return <CommerceSkuManagerView isThumb={isThumb} />;
    // 6. SaaS 协作
    case "saas-issue-tracker":
      return <SaasIssueTrackerView isThumb={isThumb} />;
    case "saas-billing-settings":
      return <SaasBillingSettingsView isThumb={isThumb} />;
    // 7. CRM 与客服
    case "crm-revenue-pipeline":
      return <CrmRevenuePipelineView isThumb={isThumb} />;
    case "crm-support-desk":
      return <CrmSupportDeskView isThumb={isThumb} />;
    // 8. 官网与文档
    case "product-landing":
      return <ProductLandingView isThumb={isThumb} />;
    case "dev-docs-playground":
      return <DevDocsPlaygroundView isThumb={isThumb} />;
    // 9. AI 与桌面端
    case "ai-knowledge-studio":
      return <AiKnowledgeStudioView isThumb={isThumb} />;
    case "agent-desktop-studio":
      return <AgentDesktopStudioView isThumb={isThumb} />;
    case "desktop-db-studio":
      return <DesktopDbStudioView isThumb={isThumb} />;
    // 10. 移动 App
    case "app-mobile-office":
      return <AppMobileOfficeView isThumb={isThumb} />;
    case "app-fintech-assistant":
      return <AppFintechAssistantView isThumb={isThumb} />;
    case "app-team-messenger":
      return <AppTeamMessengerView isThumb={isThumb} />;
    // 11. 小程序
    case "mini-retail-order":
      return <MiniRetailOrderView isThumb={isThumb} />;
    case "mini-service-booking":
      return <MiniServiceBookingView isThumb={isThumb} />;
    case "mini-commerce-shop":
      return <MiniCommerceShopView isThumb={isThumb} />;
    default:
      return <ExecutiveOverviewView isThumb={isThumb} />;
  }
}
